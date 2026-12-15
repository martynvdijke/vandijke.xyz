(function () {
  var input = document.getElementById("page-search-query");
  var output = document.getElementById("page-search-results");
  var status = document.getElementById("page-search-status");
  if (!input || !output) return;

  var indexURL = input.getAttribute("data-index-url");
  var fuse = null;
  var loading = false;
  var queued = null;

  function setStatus(text) {
    if (status) status.textContent = text;
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clampRanges(length, indices) {
    if (length <= 0 || !indices || !indices.length) return [];
    var ranges = [];
    indices.forEach(function (pair) {
      if (!Array.isArray(pair) || pair.length < 2) return;
      var start = Number(pair[0]);
      var end = Number(pair[1]);
      if (!isFinite(start) || !isFinite(end)) return;
      start = Math.max(0, Math.min(length - 1, start));
      end = Math.max(start, Math.min(length - 1, end));
      ranges.push([start, end]);
    });
    ranges.sort(function (a, b) {
      return a[0] - b[0] || a[1] - b[1];
    });
    var merged = [];
    ranges.forEach(function (range) {
      var last = merged[merged.length - 1];
      if (last && range[0] <= last[1] + 1) {
        if (range[1] > last[1]) last[1] = range[1];
      } else {
        merged.push([range[0], range[1]]);
      }
    });
    return merged;
  }

  function rangesFor(matches, key, length) {
    var indices = [];
    (matches || []).forEach(function (match) {
      if (match && match.key === key && Array.isArray(match.indices)) {
        indices = indices.concat(match.indices);
      }
    });
    return clampRanges(length, indices);
  }

  function markText(text, ranges) {
    var str = String(text == null ? "" : text);
    var merged = clampRanges(str.length, ranges);
    if (!merged.length) return escapeHTML(str);
    var html = "";
    var pos = 0;
    merged.forEach(function (range) {
      if (range[0] > pos) html += escapeHTML(str.slice(pos, range[0]));
      html +=
        '<mark class="search-mark">' +
        escapeHTML(str.slice(range[0], range[1] + 1)) +
        "</mark>";
      pos = range[1] + 1;
    });
    if (pos < str.length) html += escapeHTML(str.slice(pos));
    return html;
  }

  function snippetHTML(text, ranges, maxLength) {
    var str = String(text == null ? "" : text);
    if (!str) return "";
    var merged = clampRanges(str.length, ranges);
    if (!merged.length) return escapeHTML(str);
    var limit = maxLength || 200;
    var first = merged[0];
    var start = Math.max(0, first[0] - 70);
    var end = Math.min(str.length, start + limit);
    if (end < first[1] + 1) end = Math.min(str.length, first[1] + 1);
    if (start > 0) {
      var nextSpace = str.indexOf(" ", start);
      if (nextSpace !== -1 && nextSpace < first[0] && nextSpace - start < 24) {
        start = nextSpace + 1;
      }
    }
    if (end < str.length) {
      var cut = str.lastIndexOf(" ", end);
      if (cut > first[1] + 1 && cut > end - 30) end = cut;
    }
    var windowText = str.slice(start, end);
    var windowRanges = merged
      .filter(function (range) {
        return range[1] >= start && range[0] < end;
      })
      .map(function (range) {
        return [
          Math.max(0, range[0] - start),
          Math.min(end - start - 1, range[1] - start),
        ];
      });
    var prefix = start > 0 ? "&hellip; " : "";
    var suffix = end < str.length ? " &hellip;" : "";
    return prefix + markText(windowText, windowRanges) + suffix;
  }

  function loadIndex(callback) {
    if (fuse) return callback();
    if (loading) {
      queued = callback;
      return;
    }
    loading = true;
    setStatus("Loading search index…");
    fetch(indexURL)
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        if (typeof window.Fuse !== "function") {
          throw new Error("search library unavailable");
        }
        fuse = new window.Fuse(data, {
          shouldSort: true,
          ignoreLocation: true,
          threshold: 0.3,
          includeMatches: true,
          keys: [
            { name: "title", weight: 0.8 },
            { name: "section", weight: 0.2 },
            { name: "summary", weight: 0.6 },
            { name: "content", weight: 0.4 },
          ],
        });
        loading = false;
        var pending = queued;
        queued = null;
        callback();
        if (pending) pending();
      })
      .catch(function (error) {
        loading = false;
        queued = null;
        setStatus("Search is unavailable right now (" + error.message + ").");
      });
  }

  function resultHTML(result) {
    var item = result.item || result;
    var matches = result.matches || [];
    var rawTitle = String(item.title == null ? "" : item.title);
    var title = markText(rawTitle, rangesFor(matches, "title", rawTitle.length));
    if (item.externalUrl) {
      title +=
        '<span class="text-xs ml-2 align-center cursor-default text-neutral-400 dark:text-neutral-500">' +
        escapeHTML(item.externalUrl) +
        "</span>";
    }
    var link = item.externalUrl
      ? 'target="_blank" rel="noopener" href="' +
        escapeHTML(item.externalUrl) +
        '"'
      : 'href="' + escapeHTML(item.permalink) + '"';
    var meta = [item.section, item.date]
      .filter(Boolean)
      .map(escapeHTML)
      .join(" · ");

    var summaryText = String(item.summary == null ? "" : item.summary);
    var contentText = String(item.content == null ? "" : item.content);
    var summaryMatches = rangesFor(matches, "summary", summaryText.length);
    var contentMatches = rangesFor(matches, "content", contentText.length);
    var snippet = "";
    if (summaryMatches.length) {
      snippet = snippetHTML(summaryText, summaryMatches, 200);
    } else if (contentMatches.length) {
      snippet = snippetHTML(contentText, contentMatches, 200);
    } else if (summaryText) {
      snippet = escapeHTML(summaryText);
    }

    return (
      '<li class="mb-2">' +
      '<a class="flex items-center px-3 py-2 rounded-md appearance-none bg-neutral-100 dark:bg-neutral-700 hover:bg-primary-100 dark:hover:bg-primary-900 focus:bg-primary-100 dark:focus:bg-primary-900 focus:outline-dotted focus:outline-transparent focus:outline-2" ' +
      link +
      ">" +
      '<div class="grow">' +
      '<div class="-mb-1 text-lg font-bold">' +
      title +
      "</div>" +
      (meta
        ? '<div class="text-sm text-neutral-500 dark:text-neutral-400">' +
          meta +
          "</div>"
        : "") +
      (snippet
        ? '<div class="text-sm italic search-snippet">' + snippet + "</div>"
        : "") +
      "</div>" +
      '<div class="ml-2 ltr:block rtl:hidden text-neutral-500">&rarr;</div>' +
      '<div class="mr-2 ltr:hidden rtl:block text-neutral-500">&larr;</div>' +
      "</a></li>"
    );
  }

  function render(term) {
    term = term || "";
    if (!term) {
      output.innerHTML = "";
      setStatus("Type to search the site.");
      return;
    }
    var results = fuse.search(term);
    if (!results.length) {
      output.innerHTML = "";
      setStatus('No results for “' + term + '”.');
      return;
    }
    output.innerHTML = results.map(resultHTML).join("");
    setStatus(
      results.length +
        (results.length === 1 ? " result" : " results") +
        " for “" +
        term +
        "”"
    );
  }

  function currentQuery() {
    return (new URLSearchParams(window.location.search).get("q") || "").trim();
  }

  function updateURL(term) {
    if (!window.history || typeof window.history.replaceState !== "function") {
      return;
    }
    var url;
    try {
      url = new URL(window.location.href);
    } catch (error) {
      return;
    }
    if (term) {
      url.searchParams.set("q", term);
    } else {
      url.searchParams.delete("q");
    }
    var next = url.pathname + url.search + url.hash;
    var current =
      window.location.pathname + window.location.search + window.location.hash;
    if (next !== current) {
      window.history.replaceState(null, "", next);
    }
  }

  var timer = null;
  function onInput() {
    var term = input.value.trim();
    updateURL(term);
    clearTimeout(timer);
    timer = setTimeout(function () {
      loadIndex(function () {
        render(input.value.trim());
      });
    }, 120);
  }

  input.addEventListener("input", onInput);
  input.addEventListener("search", onInput);

  window.addEventListener("popstate", function () {
    var term = currentQuery();
    input.value = term;
    if (term) {
      loadIndex(function () {
        render(input.value.trim());
      });
    } else {
      render("");
    }
  });

  var params = new URLSearchParams(window.location.search);
  var initial = (params.get("q") || "").trim();
  if (params.has("q") && !initial) {
    updateURL("");
  }
  if (initial) {
    input.value = initial;
  }
  setStatus("Type to search the site.");

  if (initial) {
    loadIndex(function () {
      render(input.value.trim());
    });
  }

  // Avoid popping the virtual keyboard on phones and small screens.
  var canAutoFocus =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;
  if (canAutoFocus) {
    try {
      input.focus({ preventScroll: true });
    } catch (error) {
      input.focus();
    }
  }
})();
