<?php
/**
 * Header
 */
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<header class="site-header" role="banner">
  <div class="container nav">
    <!-- LOGO -->
    <a class="nav__brand" href="<?php echo esc_url(home_url('/')); ?>">
      <img src="<?php echo esc_url(get_template_directory_uri() . '/assets/img/logo.svg'); ?>"
           alt="<?php bloginfo('name'); ?>" width="28" height="28" />
    </a>

    <!-- MENU (WordPress) -->
    <?php
    wp_nav_menu([
      'theme_location' => 'primary',
      'container'      => 'nav',
      'container_class'=> 'nav__menu',
      'menu_class'     => 'menu',
      'menu_id'        => 'primary-menu',
      'fallback_cb'    => false
    ]);
    ?>

    <!-- CTA -->
    <a class="btn btn--primary nav__cta" href="#contact">Hire me</a>

    <!-- TOGGLE (mobile) -->
    <button class="nav__toggle" aria-expanded="false" aria-controls="primary-menu">
      <span class="nav__toggle-bar"></span>
      <span class="sr-only">Menu</span>
    </button>
  </div>
</header>
