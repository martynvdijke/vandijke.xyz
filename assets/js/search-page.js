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

  function plainText(html) {
    var div = document.createElement("div");
    div.innerHTML = html || "";
    return (div.textContent || div.innerText || "").trim();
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

  function resultHTML(item) {
    var title = item.externalUrl
      ? item.title +
        '<span class="text-xs ml-2 align-center cursor-default text-neutral-400 dark:text-neutral-500">' +
        item.externalUrl +
        "</span>"
      : item.title;
    var link = item.externalUrl
      ? 'target="_blank" rel="noopener" href="' + item.externalUrl + '"'
      : 'href="' + item.permalink + '"';
    var meta = [item.section, item.date].filter(Boolean).join(" · ");
    var summary = plainText(item.summary);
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
        ? '<div class="text-sm text-neutral-500 dark:text-neutral-400">' + meta + "</div>"
        : "") +
      (summary ? '<div class="text-sm italic">' + summary + "</div>" : "") +
      "</div>" +
      '<div class="ml-2 ltr:block rtl:hidden text-neutral-500">&rarr;</div>' +
      '<div class="mr-2 ltr:hidden rtl:block text-neutral-500">&larr;</div>' +
      "</a></li>"
    );
  }

  function render(term) {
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
    output.innerHTML = results.map(function (result) {
      return resultHTML(result.item);
    }).join("");
    setStatus(
      results.length + (results.length === 1 ? " result" : " results") + " for “" + term + "”"
    );
  }

  var timer = null;
  function onInput() {
    var term = input.value.trim();
    clearTimeout(timer);
    timer = setTimeout(function () {
      loadIndex(function () {
        render(term);
      });
    }, 120);
  }

  input.addEventListener("input", onInput);
  input.addEventListener("search", onInput);

  var initial = new URLSearchParams(window.location.search).get("q");
  if (initial) {
    input.value = initial;
  }
  setStatus("Type to search the site.");

  if (initial) {
    loadIndex(function () {
      render(initial.trim());
    });
  }
})();
