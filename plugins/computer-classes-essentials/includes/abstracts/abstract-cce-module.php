<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

abstract class Abstract_CCE_Module {

    /**
     * Module ID.
     * @var string
     */
    protected $id = '';

    /**
     * Determine if the module should be active.
     * @return bool
     */
    public function is_active() {
        return true;
    }

    /**
     * Get dependencies required for this module.
     * @return array Array of class names or functions that must exist.
     */
    public function get_dependencies() {
        return array();
    }

    /**
     * Initialize the module.
     */
    abstract public function init();

    /**
     * Check if dependencies are met.
     */
    public function check_dependencies() {
        $deps = $this->get_dependencies();
        foreach ( $deps as $dep ) {
            if ( ! class_exists( $dep ) && ! function_exists( $dep ) ) {
                return false;
            }
        }
        return true;
    }
}
