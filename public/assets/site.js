// Progressive enhancement only. Every page is complete server-rendered HTML;
// documentation rendering, data normalization and highlighting are owned by
// the Protos service. Untrusted data is inserted only through textContent and
// createElement; raw HTML parsing sinks and dynamic code evaluation are not used.
(function () {
  'use strict';

  var PROJECT = 'https://github.com/protoslang/protos';

  // Mobile navigation.
  function wireMenu(doc) {
    var toggle = doc.querySelector('[data-menu-toggle]');
    var header = doc.querySelector('.site-header');
    if (!toggle || !header) return;
    toggle.addEventListener('click', function () {
      var open = !header.hasAttribute('data-menu-open');
      if (open) header.setAttribute('data-menu-open', '');
      else header.removeAttribute('data-menu-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.setAttribute('data-menu-ready', '');
  }

  // Theme selection (light/dark), persisted locally.
  function wireTheme(doc) {
    var toggle = doc.querySelector('[data-theme-toggle]');
    if (!toggle) return;
    toggle.addEventListener('click', function () {
      var root = doc.documentElement;
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('protos-theme', next); } catch (e) { /* optional */ }
    });
    toggle.setAttribute('data-theme-ready', '');
  }

  // Copy-to-clipboard for the installation commands. The button is created
  // here: interactive controls are outside the server's HTML vocabulary.
  function wireCopy(doc) {
    var toolbar = doc.querySelector('[data-copy-toolbar="native"]');
    var source = doc.querySelector('[data-first-run="native"]');
    if (!toolbar || !source) return;
    var status = toolbar.querySelector('[data-copy-status]');
    var button = doc.createElement('button');
    button.type = 'button';
    button.textContent = 'Copy commands';
    toolbar.insertBefore(button, status);
    button.addEventListener('click', function () {
      var clipboard = navigator.clipboard;
      if (!clipboard || !clipboard.writeText) {
        if (status) status.textContent = 'Select the commands and copy them manually.';
        return;
      }
      clipboard.writeText(source.textContent).then(function () {
        if (status) status.textContent = 'Copied';
      }, function () {
        if (status) status.textContent = 'Select the commands and copy them manually.';
      });
    });
  }

  // Instant title/path filtering of the server-rendered catalog list. The
  // ?family=&filter= query remains the no-JavaScript path.
  function wireCatalogFilter(doc) {
    var slot = doc.querySelector('[data-doc-filter-slot]');
    var families = doc.querySelector('[data-doc-family]');
    var list = doc.querySelector('[data-doc-list]');
    if (!slot || !list) return;
    var label = doc.createElement('label');
    label.htmlFor = 'doc-filter-input';
    label.textContent = 'Filter documents';
    var input = doc.createElement('input');
    input.id = 'doc-filter-input';
    input.type = 'search';
    input.value = slot.getAttribute('data-doc-filter-slot') || '';
    slot.appendChild(label);
    slot.appendChild(input);
    var selected = families ? families.getAttribute('data-doc-family') : 'all';
    input.addEventListener('input', function () {
      var query = input.value.trim().toLowerCase();
      Array.prototype.forEach.call(list.querySelectorAll('[data-doc-entry]'), function (item) {
        var key = item.getAttribute('data-doc-entry').toLowerCase();
        var itemFamily = key.split('/')[0];
        item.hidden = !((selected === 'all' || selected === itemFamily) && key.indexOf(query) !== -1);
      });
    });
  }

  // Optional bounded refresh of the server-rendered homepage release links.
  var VERSION = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/;
  function applyRelease(doc, payload) {
    if (!payload || payload.schemaVersion !== 1 ||
        (payload.state !== 'fresh' && payload.state !== 'stale')) return false;
    var r = payload.release;
    if (!r || r.prerelease !== true || typeof r.version !== 'string' || !VERSION.test(r.version)) return false;
    var tag = 'v' + r.version;
    var base = PROJECT + '/releases/download/' + tag + '/';
    var nativeName = 'protos-' + r.version + '-native-linux-x86_64.zip';
    var portableName = 'protos-' + r.version + '-posix-jvm.zip';
    var expected = [[r.native, nativeName], [r.portable, portableName],
      [r.nativeChecksum, nativeName + '.sha256'], [r.portableChecksum, portableName + '.sha256']];
    if (r.tag !== tag || r.url !== PROJECT + '/releases/tag/' + tag) return false;
    for (var i = 0; i < expected.length; i++) {
      var asset = expected[i][0];
      if (!asset || asset.name !== expected[i][1] || asset.url !== base + expected[i][1]) return false;
    }
    var links = {
      native: r.native.url, portable: r.portable.url, notes: r.url,
      nativeArchive: r.native.url, nativeChecksum: r.nativeChecksum.url,
      portableArchive: r.portable.url, portableChecksum: r.portableChecksum.url
    };
    Object.keys(links).forEach(function (key) {
      var element = doc.querySelector('[data-live-release="' + key + '"]');
      if (element) element.href = links[key];
    });
    return true;
  }

  function refreshRelease(doc) {
    if (!doc.querySelector('[data-live-release="native"]') || !window.fetch) return;
    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 9000) : null;
    fetch('/api/live/release', {
      method: 'GET', cache: 'no-store', headers: { Accept: 'application/json' },
      signal: controller ? controller.signal : undefined
    }).then(function (response) {
      return response.ok ? response.json() : null;
    }).then(function (payload) {
      if (payload) applyRelease(doc, payload);
    }).catch(function () {
      // Keep the server-rendered links.
    }).then(function () {
      if (timer) clearTimeout(timer);
    });
  }

  // Playground: turns the page's program into an editor. The program runs in
  // a separate service; its output is untrusted and shown only as text.
  var OUTCOMES = {
    'finished': 'Finished.',
    'failed': 'The program ended with an error.',
    'killed': 'The program was stopped because it used too many resources.',
    'time-limit': 'Stopped: the program ran for more than 5 seconds.',
    'output-limit': 'Stopped: the program wrote too much output.',
    'busy': 'The playground is busy. Try again in a few seconds.'
  };

  function wirePlayground(doc) {
    if (location.pathname !== '/playground/' || !window.fetch) return;
    var sample = doc.querySelector('.markdown pre');
    if (!sample) return;

    var editor = doc.createElement('textarea');
    editor.className = 'playground-source';
    editor.value = sample.textContent;
    editor.spellcheck = false;
    editor.setAttribute('autocapitalize', 'off');
    editor.setAttribute('aria-label', 'Protos program');

    var toolbar = doc.createElement('div');
    toolbar.className = 'playground-toolbar';
    var button = doc.createElement('button');
    button.type = 'button';
    button.textContent = 'Run';
    var status = doc.createElement('span');
    status.setAttribute('role', 'status');
    toolbar.appendChild(button);
    toolbar.appendChild(status);

    var output = doc.createElement('pre');
    output.className = 'playground-output';
    output.tabIndex = 0;
    output.setAttribute('aria-label', 'Program output');

    sample.parentNode.insertBefore(toolbar, sample.nextSibling);
    sample.parentNode.insertBefore(output, toolbar.nextSibling);
    sample.parentNode.replaceChild(editor, sample);

    button.addEventListener('click', function () {
      if (!editor.value.trim()) {
        status.textContent = 'Write a program first.';
        return;
      }
      button.disabled = true;
      output.textContent = '';
      status.textContent = 'Running…';
      var controller = window.AbortController ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;
      fetch('/api/playground/run', {
        method: 'POST', cache: 'no-store', credentials: 'omit',
        headers: { 'Content-Type': 'text/x-protos' }, body: editor.value,
        signal: controller ? controller.signal : undefined
      }).then(function (response) {
        var message = OUTCOMES[response.headers.get('X-Playground-Outcome')];
        if (response.status === 413) message = 'The program is too long.';
        if (!message) throw new Error('unavailable');
        if (!response.ok) return { message: message, text: '' };
        return response.text().then(function (text) {
          return { message: message, text: text };
        });
      }).then(function (result) {
        status.textContent = result.message;
        output.textContent = result.text;
      }).catch(function () {
        status.textContent = 'The playground is not available right now.';
      }).then(function () {
        if (timer) clearTimeout(timer);
        button.disabled = false;
      });
    });
  }

  function start() {
    var doc = document;
    wirePlayground(doc);
    wireMenu(doc);
    wireTheme(doc);
    wireCopy(doc);
    wireCatalogFilter(doc);
    refreshRelease(doc);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
