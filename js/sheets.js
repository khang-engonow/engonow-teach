/* Engonow Teach — đọc file Excel (.xlsx) và .csv ngay trong trình duyệt, không gửi file đi đâu.
   Một file .xlsx là một gói zip chứa XML: đọc mục lục zip, giải nén bằng DecompressionStream, rồi đọc XML bằng DOMParser. */
(function () {
  'use strict';
  var EOT = window.EOT;
  var MAX_FILE = 2 * 1024 * 1024, MAX_ENTRY = 6 * 1024 * 1024, MAX_ROWS = 2000;

  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

  /* ── zip ── */
  function zipEntries(buf) {
    var dv = new DataView(buf), n = buf.byteLength, i, eocd = -1;
    for (i = n - 22; i >= Math.max(0, n - 66000); i--) { if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; } }
    if (eocd < 0) throw new Error('File không phải định dạng .xlsx.');
    var count = dv.getUint16(eocd + 10, true), off = dv.getUint32(eocd + 16, true), out = {}, dec = new TextDecoder();
    for (i = 0; i < count && off + 46 <= n; i++) {
      if (dv.getUint32(off, true) !== 0x02014b50) break;
      var method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true), usize = dv.getUint32(off + 24, true);
      var nl = dv.getUint16(off + 28, true), el = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lho = dv.getUint32(off + 42, true);
      var name = dec.decode(new Uint8Array(buf, off + 46, nl));
      out[name] = { method: method, csize: csize, usize: usize, lho: lho };
      off += 46 + nl + el + cl;
    }
    return out;
  }
  function inflate(bytes) {
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('Trình duyệt này chưa đọc được file .xlsx. Thầy cô lưu file thành .csv rồi tải lên, hoặc sao chép các ô và dán vào ô Nội dung.'));
    /* đọc từng khúc và dừng khi vượt trần: kích thước ghi trong file zip là do người tạo file tự khai, không tin được */
    var reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = [], total = 0;
    function pump() {
      return reader.read().then(function (r) {
        if (r.done) { var out = new Uint8Array(total), at = 0; parts.forEach(function (p) { out.set(p, at); at += p.length; }); return out.buffer; }
        total += r.value.length;
        if (total > MAX_ENTRY) { try { reader.cancel(); } catch (e) { /* bỏ qua */ } throw new Error('File quá lớn so với một bộ đề.'); }
        parts.push(r.value); return pump();
      });
    }
    return pump();
  }
  function readEntry(buf, e) {
    if (!e) return Promise.resolve(null);
    if (e.usize > MAX_ENTRY) return Promise.reject(new Error('File quá lớn so với một bộ đề.'));
    var dv = new DataView(buf);
    if (e.lho + 30 > buf.byteLength || dv.getUint32(e.lho, true) !== 0x04034b50) return Promise.reject(new Error('File .xlsx bị lỗi.'));
    var start = e.lho + 30 + dv.getUint16(e.lho + 26, true) + dv.getUint16(e.lho + 28, true), bytes = new Uint8Array(buf, start, e.csize);
    var p = e.method === 0 ? Promise.resolve(bytes.buffer.slice(start, start + e.csize)) : (e.method === 8 ? inflate(bytes) : Promise.reject(new Error('File .xlsx dùng kiểu nén chưa hỗ trợ.')));
    return p.then(function (ab) { return new TextDecoder().decode(ab); });
  }
  function xml(text) { return text ? new DOMParser().parseFromString(text, 'application/xml') : null; }
  function tags(node, name) { return node ? Array.prototype.slice.call(node.getElementsByTagNameNS('*', name)) : []; }
  function siText(si) { return tags(si, 't').filter(function (t) { return !(t.parentNode && t.parentNode.localName === 'rPh'); }).map(function (t) { return t.textContent; }).join(''); }
  function colIndex(ref) { var m = /^([A-Z]+)/.exec(ref || ''), n = 0, i; if (!m) return -1; for (i = 0; i < m[1].length; i++) n = n * 26 + (m[1].charCodeAt(i) - 64); return n - 1; }

  function readXlsx(buf) {
    var entries = zipEntries(buf);
    return Promise.all([readEntry(buf, entries['xl/workbook.xml']), readEntry(buf, entries['xl/_rels/workbook.xml.rels']), readEntry(buf, entries['xl/sharedStrings.xml'])]).then(function (r) {
      var wb = xml(r[0]), rels = xml(r[1]), sst = xml(r[2]);
      if (!wb) throw new Error('File không phải định dạng .xlsx.');
      var strings = tags(sst, 'si').map(siText), target = {};
      tags(rels, 'Relationship').forEach(function (x) { var t = x.getAttribute('Target') || ''; target[x.getAttribute('Id')] = t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); });
      var sheets = tags(wb, 'sheet').slice(0, 12).map(function (s) {
        var rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
        return { name: s.getAttribute('name') || '', path: target[rid] };
      }).filter(function (s) { return s.path && entries[s.path]; });
      return Promise.all(sheets.map(function (s) {
        return readEntry(buf, entries[s.path]).then(function (text) {
          var doc = xml(text), rows = [];
          tags(doc, 'row').slice(0, MAX_ROWS).forEach(function (row) {
            var cells = [], next = 0;
            tags(row, 'c').forEach(function (c) {
              var ci = colIndex(c.getAttribute('r')); if (ci < 0) ci = next; next = ci + 1; if (ci > 30) return;
              var t = c.getAttribute('t'), v = tags(c, 'v')[0], val = '';
              if (t === 's') val = v ? (strings[parseInt(v.textContent, 10)] || '') : '';
              else if (t === 'inlineStr') val = siText(c);
              else if (v) val = v.textContent;
              cells[ci] = String(val).replace(/\r?\n/g, ' ').trim();
            });
            for (var k = 0; k < cells.length; k++) if (cells[k] === undefined) cells[k] = '';
            while (cells.length && !cells[cells.length - 1]) cells.pop();
            if (cells.length) rows.push(cells);
          });
          return { name: s.name, rows: rows };
        });
      }));
    });
  }

  /* ── csv / tsv ── */
  function readCsv(text) {
    text = String(text || '').replace(/^﻿/, '');
    var first = text.split(/\r?\n/)[0] || '', delim = first.indexOf('\t') >= 0 ? '\t' : (first.split(';').length > first.split(',').length ? ';' : ',');
    var rows = [], row = [], cell = '', q = false, i, ch;
    for (i = 0; i < text.length; i++) {
      ch = text.charAt(i);
      if (q) { if (ch === '"') { if (text.charAt(i + 1) === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"' && cell === '') q = true;
      else if (ch === delim) { row.push(cell.trim()); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text.charAt(i + 1) === '\n') i++; row.push(cell.trim()); cell = ''; if (row.some(Boolean)) rows.push(row); row = []; if (rows.length >= MAX_ROWS) break; }
      else cell += ch;
    }
    row.push(cell.trim()); if (row.some(Boolean)) rows.push(row);
    return [{ name: '', rows: rows }];
  }

  function readSheetFile(file) {
    if (!file) return Promise.reject(new Error('Chưa chọn file.'));
    if (file.size > MAX_FILE) return Promise.reject(new Error('File quá lớn so với một bộ đề (tối đa 2 MB).'));
    var name = String(file.name || '').toLowerCase();
    if (/\.(xls|ods|numbers)$/.test(name)) return Promise.reject(new Error('Hãy lưu file ở dạng .xlsx hoặc .csv rồi tải lên lại.'));
    return file.arrayBuffer().then(function (buf) {
      var sig = buf.byteLength > 4 ? new DataView(buf).getUint32(0, true) : 0;
      if (sig === 0x04034b50) return readXlsx(buf);
      return readCsv(new TextDecoder().decode(buf));
    });
  }

  /* ── từ các trang tính thành bộ đề ── */
  var SHEET_GAME = { 'trac nghiem': 'quiz', 'quiz': 'quiz', 'dien tu': 'fill', 'dien tu vao cho trong': 'fill', 'fill': 'fill', 'fill in the blanks': 'fill', 'lat the': 'pairs', 'ghep cap': 'pairs', 'pairs': 'pairs', 'bang cau hoi': 'board', 'board': 'board', 'phan loai': 'sort', 'sort': 'sort', 'sap xep': 'order', 'order': 'order' };
  var HEADS = { 'cau': 1, 'cau dap an trong ngoac vuong': 1, 've a': 1, 'chu de': 1, 'nhom': 1, 'cau lenh': 1, 'cau hoi': 1, 'term': 1, 'question': 1, 'tu': 1, 'thuat ngu': 1 };
  function bodyRows(rows) { return rows.length && HEADS[norm(rows[0][0])] ? rows.slice(1) : rows; }
  function rowsToText(rows) { return bodyRows(rows).map(function (r) { return r.join('\t'); }).join('\n'); }
  /* Trả về { sets: [...], loose: {rows} | null, notes: [...] }.
     Trang tính có tên trùng một trò chơi thành một bộ đề. File không có trang nào trùng tên thì trả phần "loose" để điền vào ô Nội dung. */
  function sheetsToSets(sheets, fileName, meta) {
    var base = String(fileName || 'Bộ đề').replace(/\.[^.]+$/, '').slice(0, 90), found = [], notes = [], loose = null;
    sheets.forEach(function (sh) {
      var game = SHEET_GAME[norm(sh.name)];
      if (!game) { if (!loose && norm(sh.name) !== 'huong dan' && sh.rows.length) loose = sh; return; }
      var text = rowsToText(sh.rows); if (!text.trim()) return;
      var r = EOT.parseText(game, text);
      if (!r.data) { notes.push('Trang "' + sh.name + '": ' + r.error); return; }
      if (r.skipped.length) notes.push('Trang "' + sh.name + '": bỏ qua ' + r.skipped.length + ' dòng chưa đủ cột.');
      found.push({ game: game, data: r.data });
    });
    var sets = found.map(function (f) {
      return EOT.cleanSet({ id: EOT.uid(), title: found.length > 1 ? base + ' · ' + EOT.GAMES[f.game].vi : base, subject: meta && meta.subject, grade: meta && meta.grade, game: f.game, data: f.data });
    });
    return { sets: sets, loose: sets.length ? null : loose, notes: notes };
  }

  EOT.readSheetFile = readSheetFile; EOT.sheetsToSets = sheetsToSets; EOT.rowsToText = rowsToText;
})();
