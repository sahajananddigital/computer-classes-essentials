<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class CCE_Core {

    protected static $_instance = null;
    
    /**
     * Active modules.
     * @var array
     */
    public $modules = array();

    public static function instance() {
        if ( is_null( self::$_instance ) ) {
            self::$_instance = new self();
        }
        return self::$_instance;
    }

    public function __construct() {
        $this->includes();
        $this->load_modules();
        $this->init_hooks();
    }

    private function includes() {
        require_once CCE_PLUGIN_DIR . 'includes/abstracts/abstract-cce-module.php';
        
        // These could be auto-loaded later, but for now we manually require the files,
        // and then dynamically instantiate them if they are active.
        require_once CCE_PLUGIN_DIR . 'includes/admin/class-cce-whitelabel.php';
        require_once CCE_PLUGIN_DIR . 'includes/dashboard/class-cce-student-dashboard.php';
        require_once CCE_PLUGIN_DIR . 'includes/integrations/class-cce-integration-manager.php';
    }
    
    private function load_modules() {
        $available_modules = array(
            'CCE_Whitelabel',
            'CCE_Student_Dashboard',
            'CCE_Integration_Manager'
        );
        
        foreach ( $available_modules as $class_name ) {
            if ( class_exists( $class_name ) ) {
                $module = new $class_name();
                if ( $module instanceof Abstract_CCE_Module && $module->is_active() && $module->check_dependencies() ) {
                    $module->init();
                    $this->modules[ get_class( $module ) ] = $module;
                }
            }
        }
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
