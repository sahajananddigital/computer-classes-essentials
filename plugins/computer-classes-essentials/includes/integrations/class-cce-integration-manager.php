<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class CCE_Integration_Manager extends Abstract_CCE_Module {

    protected $id = 'integration_manager';

    public function init() {
        add_action( 'plugins_loaded', array( $this, 'load_integrations' ), 20 );
    }

    public function load_integrations() {
        // Check for LearnDash
        if ( defined( 'LEARNDASH_VERSION' ) ) {
            require_once CCE_PLUGIN_DIR . 'includes/integrations/class-cce-learndash.php';
            new CCE_LearnDash_Integration();
        }

        // Check for Sensei
        if ( function_exists( 'Sensei' ) || class_exists( 'Sensei_Main' ) ) {
            require_once CCE_PLUGIN_DIR . 'includes/integrations/class-cce-sensei.php';
            new CCE_Sensei_Integration();
        }

        // Check for WooCommerce
        if ( class_exists( 'WooCommerce' ) ) {
            require_once CCE_PLUGIN_DIR . 'includes/integrations/class-cce-woocommerce.php';
            new CCE_WooCommerce_Integration();
        }
    }
}
