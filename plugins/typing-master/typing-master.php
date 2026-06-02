<?php
/**
 * Plugin Name:       Typing Master
 * Plugin URI:        https://github.com/multidots/typing-master
 * Description:       Embed a typing speed test on any page. Measures WPM, accuracy, and errors.
 * Version:           1.0.0
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Author:            Multidots
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       typing-master
 *
 * @package TypingMaster
 */

defined( 'ABSPATH' ) || exit;

define( 'TYPING_MASTER_VERSION', '1.0.0' );
define( 'TYPING_MASTER_PLUGIN_FILE', __FILE__ );
define( 'TYPING_MASTER_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'TYPING_MASTER_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

/**
 * Unique suffix for HTML ids. Uses core `wp_unique_id()` on WP 6.4+.
 *
 * @return string
 */
function typing_master_unique_id() {
	if ( function_exists( 'wp_unique_id' ) ) {
		return wp_unique_id();
	}
	static $counter = 0;
	return (string) ++$counter;
}

require_once TYPING_MASTER_PLUGIN_DIR . 'includes/class-typing-master.php';
require_once TYPING_MASTER_PLUGIN_DIR . 'includes/class-typing-master-api.php';

/**
 * Bootstrap plugin.
 */
function typing_master_init() {
	Typing_Master::instance();
	new Typing_Master_API();
}
add_action( 'plugins_loaded', 'typing_master_init' );

/**
 * Activation: set default options.
 */
function typing_master_activate() {
	$defaults = array(
		'duration'     => 60,
		'difficulty'   => 'medium',
		'show_restart' => true,
	);

	if ( ! get_option( 'typing_master_settings' ) ) {
		add_option( 'typing_master_settings', $defaults );
	}
}
register_activation_hook( __FILE__, 'typing_master_activate' );
