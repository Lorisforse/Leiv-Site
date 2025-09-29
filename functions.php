<?php
// Setup tema: title tag, immagini in evidenza, HTML5, logo, menu
add_action('after_setup_theme', function () {
  add_theme_support('title-tag');
  add_theme_support('post-thumbnails');
  add_theme_support('html5', ['search-form','gallery','caption','script','style']);
  add_theme_support('custom-logo', [
    'height' => 60, 'width' => 200, 'flex-width' => true, 'flex-height' => true
  ]);

  register_nav_menus([
    'primary' => 'Menu principale',
    'footer'  => 'Menu footer',
  ]);
});

// Enqueue CSS & JS del tema
add_action('wp_enqueue_scripts', function () {
    // Font
    wp_enqueue_style(
        'my-theme-fonts',
        'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap',
        [],
        null
    );

    // CSS principale (già esistente)
    wp_enqueue_style('my-theme-style', get_stylesheet_uri(), ['my-theme-fonts'], wp_get_theme()->get('Version'));

    // JS (separa app.js e nav.js come già hai in /assets/js)
    wp_enqueue_script('my-theme-app', get_template_directory_uri() . '/assets/js/app.js', [], null, true);
    wp_enqueue_script('my-theme-nav', get_template_directory_uri() . '/assets/js/nav.js', [], null, true);
});