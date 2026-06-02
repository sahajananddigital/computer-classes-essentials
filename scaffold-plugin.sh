#!/bin/bash

# Define directories
PROJECT_DIR="computer-classes-plugin"
WP_CONTENT_DIR="$PROJECT_DIR/wp-content"
PLUGIN_DIR="$WP_CONTENT_DIR/plugins/computer-classes-essentials"

echo "Scaffolding Computer Classes Essentials Plugin Environment..."

# Create project directory
mkdir -p "$PROJECT_DIR"
mkdir -p "$PLUGIN_DIR"
mkdir -p "$PLUGIN_DIR/includes/admin"
mkdir -p "$PLUGIN_DIR/includes/dashboard"
mkdir -p "$PLUGIN_DIR/includes/integrations"
mkdir -p "$PLUGIN_DIR/languages"

# Create docker-compose.yml
cat << 'EOF' > "$PROJECT_DIR/docker-compose.yml"
version: '3.8'

services:
  db:
    image: mariadb:10.6
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: wordpress
      MYSQL_USER: wpuser
      MYSQL_PASSWORD: wppassword
    volumes:
      - db_data:/var/lib/mysql

  wordpress:
    depends_on:
      - db
    image: wordpress:latest
    ports:
      - "8000:80"
    restart: always
    environment:
      WORDPRESS_DB_HOST: db:3306
      WORDPRESS_DB_USER: wpuser
      WORDPRESS_DB_PASSWORD: wppassword
      WORDPRESS_DB_NAME: wordpress
      WORDPRESS_DEBUG: 1
      WORDPRESS_CONFIG_EXTRA: |
        define( 'WP_ALLOW_MULTISITE', true );
    volumes:
      - ./wp-content/plugins:/var/www/html/wp-content/plugins

volumes:
  db_data:
EOF

# Create main plugin file
cat << 'EOF' > "$PLUGIN_DIR/computer-classes-essentials.php"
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
EOF

# Create core class
cat << 'EOF' > "$PLUGIN_DIR/includes/class-cce-core.php"
<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class CCE_Core {

    protected static $_instance = null;

    public static function instance() {
        if ( is_null( self::$_instance ) ) {
            self::$_instance = new self();
        }
        return self::$_instance;
    }

    public function __construct() {
        $this->includes();
        $this->init_hooks();
    }

    private function includes() {
        require_once CCE_PLUGIN_DIR . 'includes/admin/class-cce-whitelabel.php';
        require_once CCE_PLUGIN_DIR . 'includes/dashboard/class-cce-student-dashboard.php';
        require_once CCE_PLUGIN_DIR . 'includes/integrations/class-cce-integration-manager.php';
    }

    private function init_hooks() {
        add_action( 'plugins_loaded', array( $this, 'load_textdomain' ) );
    }

    public function load_textdomain() {
        load_plugin_textdomain( 'computer-classes-essentials', false, dirname( plugin_basename( __FILE__ ) ) . '/../languages/' );
    }

    public static function activate( $network_wide ) {
        // Handle activation tasks, creating DB tables if needed.
    }

    public static function deactivate( $network_wide ) {
        // Handle deactivation tasks.
    }
}
EOF

# Create whitelabel class
cat << 'EOF' > "$PLUGIN_DIR/includes/admin/class-cce-whitelabel.php"
<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class CCE_Whitelabel {

    public function __construct() {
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
new CCE_Whitelabel();
EOF

# Create dashboard class
cat << 'EOF' > "$PLUGIN_DIR/includes/dashboard/class-cce-student-dashboard.php"
<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class CCE_Student_Dashboard {

    public function __construct() {
        add_shortcode( 'cce_student_dashboard', array( $this, 'render_dashboard' ) );
    }

    public function render_dashboard( $atts ) {
        ob_start();
        ?>
        <div class="cce-dashboard-container">
            <h2><?php esc_html_e( 'Student Progress Dashboard', 'computer-classes-essentials' ); ?></h2>
            <div class="cce-stats">
                <p><?php esc_html_e( 'Welcome back! Here are your course statistics.', 'computer-classes-essentials' ); ?></p>
                <!-- Dashboard UI goes here -->
            </div>
        </div>
        <?php
        return ob_get_clean();
    }
}
new CCE_Student_Dashboard();
EOF

# Create Integration Manager class
cat << 'EOF' > "$PLUGIN_DIR/includes/integrations/class-cce-integration-manager.php"
<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class CCE_Integration_Manager {

    public function __construct() {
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
new CCE_Integration_Manager();
EOF

# Create specific integration classes
cat << 'EOF' > "$PLUGIN_DIR/includes/integrations/class-cce-learndash.php"
<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class CCE_LearnDash_Integration {
    public function __construct() {
        add_action( 'learndash_course_completed', array( $this, 'sync_progress' ) );
    }

    public function sync_progress( $data ) {
        // Sync course completion to CCE dashboard
    }
}
EOF

cat << 'EOF' > "$PLUGIN_DIR/includes/integrations/class-cce-sensei.php"
<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class CCE_Sensei_Integration {
    public function __construct() {
        add_action( 'sensei_user_course_end', array( $this, 'sync_progress' ), 10, 2 );
    }

    public function sync_progress( $user_id, $course_id ) {
        // Sync course completion to CCE dashboard
    }
}
EOF

cat << 'EOF' > "$PLUGIN_DIR/includes/integrations/class-cce-woocommerce.php"
<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class CCE_WooCommerce_Integration {
    public function __construct() {
        // e.g. Sync purchases to access
    }
}
EOF

# Make script executable just in case
chmod +x "$0"

echo "Scaffolding complete! Your plugin is generated at $PLUGIN_DIR."
echo "To start development:"
echo "1. cd $PROJECT_DIR"
echo "2. docker compose up -d"
echo "3. Go to http://localhost:8000 and setup WordPress Multisite."
