<?php
/**
 * Plugin Name:       Computer Classes Essentials
 * Description:       A highly modular WordPress Multisite-compatible plugin with white-label support, student progress dashboard, and LMS integrations.
 * Version:           1.0.0
 * Author:            Your Name
 * Text Domain:       computer-classes-essentials
 * Domain Path:       /languages
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

// Define plugin constants
define( 'CCE_VERSION', '1.0.0' );
define( 'CCE_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'CCE_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

// Require Core class
require_once CCE_PLUGIN_DIR . 'includes/class-cce-core.php';

/**
 * Main instance of the plugin.
 */
function CCE() {
    return CCE_Core::instance();
}

// Global for backwards compatibility.
$GLOBALS['cce'] = CCE();

// Activation hook (Network wide activation support)
register_activation_hook( __FILE__, array( 'CCE_Core', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'CCE_Core', 'deactivate' ) );
