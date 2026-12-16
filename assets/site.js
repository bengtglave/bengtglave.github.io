/* Builds the hub, the year pages and the event pages from data/content.js.
   Loaded with a plain <script> tag rather than fetch(), so the site also works
   when you just double-click index.html on your own computer. */

(function () {
  "use strict";

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* An event's name becomes its web address: "Season of the Witch" turns into
     season-of-the-witch. Nothing to maintain in content.js -- but if you rename
     an event, any bookmark straight to it stops working. */
  function slugify(name) {
    return String(name == null ? "" : name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function countPages(year) {
    return (year.events || []).reduce(function (total, event) {
      return total + (event.pages || []).length;
    }, 0);
  }

  function plural(n, word) {
    return n + " " + word + (n === 1 ? "" : "s");
  }

  function sortedYears() {
    return (SITE.years || []).slice().sort(function (a, b) {
      return b.year - a.year;
    });
  }

  function findYear(requested) {
    var years = sortedYears();
    return years.filter(function (y) {
      return String(y.year) === String(requested);
    })[0] || years[0];
  }

  function pageCards(event) {
    var html = '<div class="pages">';
    (event.pages || []).forEach(function (page) {
      html += '<a class="page-card" href="' + esc(page.href) + '">' +
        '<span class="icon">' + esc(page.emoji || "\u2726") + "</span>" +
        "<h4>" + esc(page.title) + "</h4>" +
        "<p>" + esc(page.blurb || "") + "</p>" +
        '<span class="open">Open &#8594;</span>' +
        "</a>";
    });
    return html + "</div>";
  }

  function notFound(mount, backHref, backLabel) {
    mount.innerHTML = '<a class="backlink" href="' + esc(backHref) + '">&#8592; ' +
      esc(backLabel) + "</a>" +
      '<div class="empty">Nothing here yet.</div>';
  }

  /* ------------------------------------------------------------------ home */

  function renderHome(mount) {
    document.title = SITE.title;

    var html = '<header class="masthead">' +
      '<div class="crest">' + esc(SITE.title) + "</div>" +
      "<h1>Every year, a few good ideas.</h1>" +
      '<p class="tagline">' + esc(SITE.tagline) + "</p>" +
      "</header>" +
      '<div class="rule"></div>' +
      '<main class="years">';

    sortedYears().forEach(function (year) {
      var names = (year.events || []).map(function (e) { return e.name; });
      html += '<a class="year-card" href="year.html?y=' + encodeURIComponent(year.year) + '">' +
        '<div class="numeral">' + esc(year.year) + "</div>" +
        "<div>" +
        '<p class="blurb">' + esc(year.blurb || "") + "</p>" +
        '<p class="contents">' + esc(names.join("  \u00b7  ")) +
        "  \u2014  " + plural(countPages(year), "page") + "</p>" +
        '<span class="go">Open ' + esc(year.year) + " &#8594;</span>" +
        "</div></a>";
    });

    html += "</main>";
    html += '<footer class="foot">Made at home. Add the next one whenever inspiration strikes.</footer>';
    mount.innerHTML = html;
  }

  /* ------------------------------------------------------------- year page */
  /* Lists the events only. Each one opens its own menu, so a year with a lot
     in it stays a short page instead of one long scroll. */

  function renderYear(mount) {
    var params = new URLSearchParams(window.location.search);
    var year = findYear(params.get("y"));

    if (!year) {
      notFound(mount, "index.html", "All years");
      return;
    }

    document.title = year.year + " \u00b7 " + SITE.title;

    var html = '<a class="backlink" href="index.html">&#8592; All years</a>' +
      '<header class="masthead" style="text-align:left">' +
      '<div class="crest">' + esc(SITE.title) + "</div>" +
      '<h1 class="year-title">' + esc(year.year) + "</h1>" +
      '<p class="tagline" style="margin-left:0;text-align:left">' +
      esc(year.blurb || "") + "</p></header>";

    html += '<div class="events">';
    (year.events || []).forEach(function (event) {
      var count = (event.pages || []).length;
      html += '<a class="event-card" style="--accent:' + esc(event.accent || "#c8a24a") +
        '" href="event.html?y=' + encodeURIComponent(year.year) +
        "&e=" + encodeURIComponent(slugify(event.name)) + '">' +
        '<span class="emblem">' + esc(event.emoji || "\u2726") + "</span>" +
        "<div>" +
        "<h3>" + esc(event.name) + "</h3>" +
        (event.when ? '<span class="when">' + esc(event.when) + "</span>" : "") +
        '<p class="blurb">' + esc(event.blurb || "") + "</p>" +
        '<span class="go">' + plural(count, "page") + " &#8594;</span>" +
        "</div></a>";
    });
    html += "</div>";

    html += '<footer class="foot">' + esc(SITE.title) + " &middot; " + esc(year.year) + "</footer>";
    mount.innerHTML = html;
  }

  /* ------------------------------------------------------------ event page */
  /* One event and nothing else: every page inside it, as a menu. */

  function renderEvent(mount) {
    var params = new URLSearchParams(window.location.search);
    var year = findYear(params.get("y"));

    if (!year) {
      notFound(mount, "index.html", "All years");
      return;
    }

    var yearHref = "year.html?y=" + encodeURIComponent(year.year);
    var wanted = params.get("e");
    var events = year.events || [];
    var event = events.filter(function (e) {
      return slugify(e.name) === wanted;
    })[0];

    if (!event) {
      notFound(mount, yearHref, String(year.year));
      return;
    }

    document.title = event.name + " \u00b7 " + year.year + " \u00b7 " + SITE.title;

    var html = '<a class="backlink" href="' + esc(yearHref) + '">&#8592; ' +
      esc(year.year) + "</a>" +
      '<header class="masthead" style="text-align:left">' +
      '<div class="crest">' + esc(SITE.title) + " &middot; " + esc(year.year) + "</div>" +
      '<h1 class="event-title">' + esc(event.emoji || "") + " " + esc(event.name) + "</h1>" +
      (event.when ? '<p class="event-when"><span class="when">' +
        esc(event.when) + "</span></p>" : "") +
      (event.blurb ? '<p class="tagline" style="margin-left:0;text-align:left">' +
        esc(event.blurb) + "</p>" : "") +
      "</header>";

    html += '<section class="event" style="--accent:' + esc(event.accent || "#c8a24a") +
      ';margin-top:clamp(20px,4vw,30px)">' + pageCards(event) + "</section>";

    html += '<footer class="foot">' + esc(SITE.title) + " &middot; " + esc(year.year) + "</footer>";
    mount.innerHTML = html;
  }

  /* ---------------------------------------------------------------- start */

  document.addEventListener("DOMContentLoaded", function () {
    var mount = document.querySelector("[data-site]");
    if (!mount) return;
    if (typeof SITE === "undefined") {
      mount.innerHTML = '<div class="empty">Could not load data/content.js.</div>';
      return;
    }
    var kind = mount.getAttribute("data-site");
    if (kind === "year") renderYear(mount);
    else if (kind === "event") renderEvent(mount);
    else renderHome(mount);
  });
})();
