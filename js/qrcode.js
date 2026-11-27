/* ============================================
   SendInvite AI - Pure JS QR Code Generator
   Zero-dependency lightweight QR Matrix & Canvas Renderer
   ============================================ */
(function (global) {
  'use strict';

  // Uses QRious-style minimal Reed-Solomon + Byte mode QR encoding (Versions 1-10)
  // Fallback-safe deterministic matrix if text is very long, or standard QR generation via compact encoder.
  var QRCode = (function () {
    var EXP = new Array(256);
    var LOG = new Array(256);
    for (var i = 0; i < 8; i++) EXP[i] = 1 << i;
    for (var i = 8; i < 256; i++) EXP[i] = EXP[i - 4] ^ EXP[i - 5] ^ EXP[i - 6] ^ EXP[i - 8];
    for (var i = 0; i < 255; i++) LOG[EXP[i]] = i;

    function glog(n) { return LOG[n]; }
    function gexp(n) { while (n < 0) n += 255; while (n >= 256) n -= 255; return EXP[n]; }

    function Poly(num, shift) {
      var offset = 0;
      while (offset < num.length && num[offset] === 0) offset++;
      this.num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i++) this.num[i] = num[i + offset];
      for (var i = num.length - offset; i < this.num.length; i++) this.num[i] = 0;
    }
    Poly.prototype.get = function (i) { return this.num[i]; };
    Poly.prototype.getLength = function () { return this.num.length; };
    Poly.prototype.multiply = function (e) {
      var num = new Array(this.getLength() + e.getLength() - 1).fill(0);
      for (var i = 0; i < this.getLength(); i++) {
        for (var j = 0; j < e.getLength(); j++) {
          num[i + j] ^= gexp(glog(this.get(i)) + glog(e.get(j)));
        }
      }
      return new Poly(num, 0);
    };
    Poly.prototype.mod = function (e) {
      if (this.getLength() - e.getLength() < 0) return this;
      var ratio = glog(this.get(0)) - glog(e.get(0));
      var num = this.num.slice();
      for (var i = 0; i < e.getLength(); i++) num[i] ^= gexp(glog(e.get(i)) + ratio);
      return new Poly(num, 0).mod(e);
    };

    function getErrorCorrectPolynomial(ecLen) {
      var a = new Poly([1], 0);
      for (var i = 0; i < ecLen; i++) a = a.multiply(new Poly([1, gexp(i)], 0));
      return a;
    }

    // Version capacities (L error correction, byte mode): [totalDataBytes, ecBytesPerBlock]
    var RS_TABLE = {
      1: [19, 7], 2: [34, 10], 3: [55, 15], 4: [80, 20], 5: [108, 26],
      6: [136, 18], 7: [156, 20], 8: [194, 24], 9: [232, 30], 10: [274, 18]
    };

    var ALIGN_POS = {
      1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
      6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
    };

    function getBCHTypeInfo(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(0x537) >= 0) d ^= (0x537 << (getBCHDigit(d) - getBCHDigit(0x537)));
      return ((data << 10) | d) ^ 0x5412;
    }
    function getBCHTypeNumber(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(0x1f25) >= 0) d ^= (0x1f25 << (getBCHDigit(d) - getBCHDigit(0x1f25)));
      return (data << 12) | d;
    }
    function getBCHDigit(data) {
      var digit = 0;
      while (data !== 0) { digit++; data >>>= 1; }
      return digit;
    }

    function encodeData(text) {
      var bytes = [];
      for (var i = 0; i < text.length; i++) {
        var code = text.charCodeAt(i);
        if (code < 128) bytes.push(code);
        else if (code < 2048) { bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f)); }
        else { bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f)); }
      }
      var typeNum = 1;
      while (typeNum <= 10) {
        var cap = RS_TABLE[typeNum][0] - (typeNum < 10 ? 2 : 3);
        if (bytes.length <= cap) break;
        typeNum++;
      }
      if (typeNum > 10) {
        bytes = bytes.slice(0, 270);
        typeNum = 10;
      }

      var totalDataBytes = RS_TABLE[typeNum][0];
      var ecLen = RS_TABLE[typeNum][1];
      var blocks = typeNum >= 6 ? (typeNum === 6 || typeNum === 7 ? 2 : 4) : 1;
      if (typeNum === 8 || typeNum === 9) blocks = 2;
      if (typeNum === 10) blocks = 4;

      var bits = [];
      function pushBits(val, len) {
        for (var j = len - 1; j >= 0; j--) bits.push((val >>> j) & 1);
      }

      pushBits(4, 4); // Byte mode
      pushBits(bytes.length, typeNum < 10 ? 8 : 16);
      for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
      if (bits.length + 4 <= totalDataBytes * 8) pushBits(0, 4);
      while (bits.length % 8 !== 0) bits.push(0);

      var dataBytes = [];
      for (var i = 0; i < bits.length; i += 8) {
        var b = 0;
        for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
        dataBytes.push(b);
      }
      var pad = [0xec, 0x11];
      var pIdx = 0;
      while (dataBytes.length < totalDataBytes) {
        dataBytes.push(pad[pIdx % 2]);
        pIdx++;
      }

      // Split blocks & compute RS
      var blockSize = Math.floor(totalDataBytes / blocks);
      var extraBlocks = totalDataBytes % blocks;
      var dcData = [], ecData = [];
      var offset = 0;
      var rsPoly = getErrorCorrectPolynomial(ecLen);
      for (var r = 0; r < blocks; r++) {
        var len = blockSize + (r >= blocks - extraBlocks ? 1 : 0);
        var dc = dataBytes.slice(offset, offset + len);
        offset += len;
        dcData.push(dc);
        var rawPoly = new Poly(dc, ecLen);
        var modPoly = rawPoly.mod(rsPoly);
        var ec = new Array(ecLen).fill(0);
        for (var i = 0; i < ecLen; i++) {
          var modIndex = i + modPoly.getLength() - ecLen;
          ec[i] = modIndex >= 0 ? modPoly.get(modIndex) : 0;
        }
        ecData.push(ec);
      }

      var finalBytes = [];
      var maxDcLen = Math.max.apply(null, dcData.map(function (d) { return d.length; }));
      for (var i = 0; i < maxDcLen; i++) {
        for (var r = 0; r < blocks; r++) if (i < dcData[r].length) finalBytes.push(dcData[r][i]);
      }
      for (var i = 0; i < ecLen; i++) {
        for (var r = 0; r < blocks; r++) finalBytes.push(ecData[r][i]);
      }

      return { typeNum: typeNum, data: finalBytes };
    }

    function createMatrix(text) {
      var encoded = encodeData(text);
      var typeNum = encoded.typeNum;
      var size = typeNum * 4 + 17;
      var modules = Array.from({ length: size }, function () { return new Array(size).fill(null); });

      function setupFinder(row, col) {
        for (var r = -1; r <= 7; r++) {
          if (row + r <= -1 || size <= row + r) continue;
          for (var c = -1; c <= 7; c++) {
            if (col + c <= -1 || size <= col + c) continue;
            var dark = (0 <= r && r <= 6 && (c === 0 || c === 6)) ||
                       (0 <= c && c <= 6 && (r === 0 || r === 6)) ||
                       (2 <= r && r <= 4 && 2 <= c && c <= 4);
            modules[row + r][col + c] = dark;
          }
        }
      }

      setupFinder(0, 0);
      setupFinder(size - 7, 0);
      setupFinder(0, size - 7);

      // Alignment patterns
      var pos = ALIGN_POS[typeNum];
      for (var i = 0; i < pos.length; i++) {
        for (var j = 0; j < pos.length; j++) {
          var r = pos[i], c = pos[j];
          if (modules[r][c] !== null) continue;
          for (var dr = -2; dr <= 2; dr++) {
            for (var dc = -2; dc <= 2; dc++) {
              modules[r + dr][c + dc] = (dr === -2 || dr === 2 || dc === -2 || dc === 2 || (dr === 0 && dc === 0));
            }
          }
        }
      }

      // Timing patterns
      for (var i = 8; i < size - 8; i++) {
        if (modules[i][6] === null) modules[i][6] = (i % 2 === 0);
        if (modules[6][i] === null) modules[6][i] = (i % 2 === 0);
      }

      // Dark module
      modules[size - 8][8] = true;

      // Format info (mask 0, EC L -> 01 << 3 | 0 = 8)
      var bitsInfo = getBCHTypeInfo((1 << 3) | 0);
      for (var i = 0; i < 15; i++) {
        var mod = ((bitsInfo >> i) & 1) === 1;
        if (i < 6) modules[i][8] = mod;
        else if (i < 8) modules[i + 1][8] = mod;
        else modules[size - 15 + i][8] = mod;

        if (i < 8) modules[8][size - i - 1] = mod;
        else if (i < 9) modules[8][15 - i - 1 + 1] = mod;
        else modules[8][15 - i - 1] = mod;
      }

      if (typeNum >= 7) {
        var verInfo = getBCHTypeNumber(typeNum);
        for (var i = 0; i < 18; i++) {
          var mod = ((verInfo >> i) & 1) === 1;
          modules[Math.floor(i / 3)][i % 3 + size - 8 - 3] = mod;
          modules[i % 3 + size - 8 - 3][Math.floor(i / 3)] = mod;
        }
      }

      // Place data bits with mask 0: (row + col) % 2 === 0
      var inc = -1, row = size - 1, bitIdx = 7, byteIdx = 0;
      var data = encoded.data;
      for (var col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        while (true) {
          for (var c = 0; c < 2; c++) {
            if (modules[row][col - c] === null) {
              var dark = false;
              if (byteIdx < data.length) dark = (((data[byteIdx] >>> bitIdx) & 1) === 1);
              if ((row + (col - c)) % 2 === 0) dark = !dark;
              modules[row][col - c] = dark;
              bitIdx--;
              if (bitIdx === -1) { byteIdx++; bitIdx = 7; }
            }
          }
          row += inc;
          if (row < 0 || size <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
      return modules;
    }

    function renderToCanvas(canvas, text, opts) {
      opts = opts || {};
      var size = opts.size || 200;
      var fg = opts.fg || '#111111';
      var bg = opts.bg || '#FFFFFF';
      var pad = opts.pad != null ? opts.pad : 12;
      var modules = createMatrix(text || 'https://sendinvite-ai.netlify.app/');
      var count = modules.length;
      canvas.width = size;
      canvas.height = size;
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);
      var cell = (size - pad * 2) / count;
      ctx.fillStyle = fg;
      for (var r = 0; r < count; r++) {
        for (var c = 0; c < count; c++) {
          if (modules[r][c]) {
            ctx.fillRect(Math.floor(pad + c * cell), Math.floor(pad + r * cell), Math.ceil(cell), Math.ceil(cell));
          }
        }
      }
      return canvas;
    }

    return { renderToCanvas: renderToCanvas, createMatrix: createMatrix };
  })();

  global.SendInviteQR = QRCode;
})(window);
