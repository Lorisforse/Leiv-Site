<?php
/**
 * Section: About
 * File: template-parts/sections/about.php
 * @package my_theme
 */
?>

<section id="about" class="section section--muted about">
  <div class="container">
    <span class="section__eyebrow"><?php esc_html_e('About me', 'my_theme'); ?></span>

    <h2 class="section__title u-display xl">
      <?php
        echo wp_kses_post(
          "Leiv isn’t <span class='u-accent'>just</span> a person.<br>It’s a design system.<br>Built for teams."
        );
      ?>
    </h2>

    <p class="section__lead">
      <?php
        echo wp_kses_post(
          "In <strong>Brussels</strong> and beyond, I deploy my design system to turn complexity into clarity, and ensure every team I join delivers breakthrough <strong>results</strong>."
        );
      ?>
    </p>

    <p class="section__lead">
    <?php
        echo wp_kses_post(
        "I’m not here to make things pretty. I’m here to make them <strong>indelible</strong>,"
        );
    ?>
    </p>

    <p class="about__closing u-display lg">
      <?php esc_html_e('and yes, I am Leiv.', 'my_theme'); ?>
    </p>
  </div>
</section>
