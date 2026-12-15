(function ($) {
  $('img[src*="/gallery/"], img[src*="/poster_gallery/"]').attr(
    "loading",
    "lazy",
  );

  $(document).on("click", ".show-form", function () {
    $("#author_info").toggle(300);
  });

  function g($) {
    return (
      ($.which > 0 || "mousedown" === $.type || "mousewheel" === $.type) &&
      f.stop().off("scroll mousedown DOMMouseScroll mousewheel keyup", g)
    );
  }

  let f = $("html, body");
  $(".scroll-to-top").on("click touchstart touchend", function ($) {
    $.preventDefault();
    f.on("scroll mousedown DOMMouseScroll mousewheel keyup", g);
    f.animate(
      {
        scrollTop: 0,
      },
      1000,
      function () {
        f.stop().off("scroll mousedown DOMMouseScroll mousewheel keyup", g);
      },
    );
  });

  // Fire on document ready.
  $(document).ready(function () {

    if ($(".show-form").length > 0) {
      $("#author_info").toggle(10);
    }
  });

  $(window).scroll(function () {
    if ($(this).scrollTop() > 100) {
      $(".scroll-to-top").fadeIn();
    } else {
      $(".scroll-to-top").fadeOut();
    }
  });
})(jQuery);
