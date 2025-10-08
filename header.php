<?php
/**
 * Header
 */
?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<header class="site-header" role="banner" data-anchor-offset="0">
  <div class="container nav">
    <!-- LOGO -->
    <a class="nav__brand" href="<?php echo esc_url(home_url('/')); ?>">
      <img src="<?php echo esc_url(get_template_directory_uri().'/assets/img/logo.svg'); ?>" alt="<?php bloginfo('name'); ?>" width="36" height="36">
    </a>

    <!-- MENU -->
    <nav class="nav__menu" aria-label="<?php esc_attr_e('Main menu','my_theme'); ?>">
      <?php
      wp_nav_menu([
        'theme_location' => 'primary',
        'container'      => false,
        'menu_class'     => 'menu',
        'menu_id'        => 'primary-menu',
        'fallback_cb'    => false,
      ]);
      ?>
    </nav>

    <!-- CTA -->
    <div class="nav__cta">
      <a class="btn btn--primary" href="#" aria-disabled="true">Hire me</a>
    </div>

    <!-- Toggle mobile -->
    <button class="nav__toggle" aria-controls="primary-menu" aria-expanded="false">
      <span class="nav__toggle-bar" aria-hidden="true"></span>
      <span class="screen-reader-text"><?php _e('Menu','my_theme'); ?></span>
    </button>
  </div>
</header>
