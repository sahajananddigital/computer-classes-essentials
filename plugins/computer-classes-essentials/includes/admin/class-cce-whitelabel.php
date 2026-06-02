<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class CCE_Whitelabel extends Abstract_CCE_Module {

    protected $id = 'whitelabel';

    public function init() {
        add_action( 'network_admin_menu', array( $this, 'add_network_menu' ) );
        add_action( 'admin_menu', array( $this, 'add_site_menu' ) );
    }

    public function add_network_menu() {
        add_submenu_page(
            'settings.php',
            __( 'Computer Classes Whitelabel', 'computer-classes-essentials' ),
            __( 'Classes Whitelabel', 'computer-classes-essentials' ),
            'manage_network_options',
            'cce-whitelabel',
            array( $this, 'settings_page' )
        );
    }

    public function add_site_menu() {
        // If not multisite or if we allow site-level override
        if ( ! is_multisite() ) {
            add_options_page(
                __( 'Computer Classes Whitelabel', 'computer-classes-essentials' ),
                __( 'Classes Whitelabel', 'computer-classes-essentials' ),
                'manage_options',
                'cce-whitelabel',
                array( $this, 'settings_page' )
            );
        }
    }

    public function settings_page() {
        echo '<div class="wrap">';
        echo '<h1>' . esc_html__( 'Whitelabel Settings', 'computer-classes-essentials' ) . '</h1>';
        echo '<p>' . esc_html__( 'Configure plugin branding and white-labeling here.', 'computer-classes-essentials' ) . '</p>';
        echo '</div>';
    }
}
