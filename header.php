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
<nav class="nav__menu" aria-label="Main">
  <ul class="menu">
    <li class="menu-item"><a href="#" tabindex="0">About me</a></li>
    <li class="menu-item"><a href="#" tabindex="0">Work</a></li>
    <li class="menu-item"><a href="#" tabindex="0">Testimonials</a></li>
    <li class="menu-item menu-item-has-children">
      <a href="#" aria-haspopup="true" aria-expanded="false">EN</a>
    </li>
  </ul>
</nav>


    <!-- CTA -->
    <a class="btn btn--primary nav__cta" href="#contact">Hire me</a>

    <!-- TOGGLE (mobile) -->
    <button class="nav__toggle" aria-expanded="false" aria-controls="primary-menu">
      <span class="nav__toggle-bar"></span>
      <span class="sr-only">Menu</span>
    </button>
  </div>
</header>
