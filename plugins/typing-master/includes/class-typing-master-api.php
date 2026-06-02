<?php
/**
 * Typing Master REST API
 */

class Typing_Master_API {

	public function __construct() {
		add_action( 'rest_api_init', array( $this, 'register_routes' ) );
	}

	public function register_routes() {
		$namespace = 'typing-master/v1';

		// Get User Profile & Coins
		register_rest_route( $namespace, '/profile', array(
			'methods'             => WP_REST_Server::READABLE,
			'callback'            => array( $this, 'get_profile' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );

		// Submit Game Result
		register_rest_route( $namespace, '/game-result', array(
			'methods'             => WP_REST_Server::CREATABLE,
			'callback'            => array( $this, 'submit_game_result' ),
			'permission_callback' => array( $this, 'check_permission' ),
		) );
	}

	public function check_permission() {
		// Only logged-in users can save progress and earn coins
		return is_user_logged_in();
	}

	public function get_profile( WP_REST_Request $request ) {
		$user_id = get_current_user_id();
		
		$coins = get_user_meta( $user_id, 'tm_coins', true );
		$high_scores = get_user_meta( $user_id, 'tm_high_scores', true );

		return rest_ensure_response( array(
			'coins'       => empty( $coins ) ? 0 : intval( $coins ),
			'high_scores' => empty( $high_scores ) ? array() : $high_scores
		) );
	}

	public function submit_game_result( WP_REST_Request $request ) {
		$user_id = get_current_user_id();
		$module  = sanitize_text_field( $request->get_param( 'module' ) );
		$score   = intval( $request->get_param( 'score' ) );
		$coins_earned = intval( $request->get_param( 'coinsEarned' ) );

		// Update Coins
		$current_coins = intval( get_user_meta( $user_id, 'tm_coins', true ) );
		update_user_meta( $user_id, 'tm_coins', $current_coins + $coins_earned );

		// Update High Score for the module
		$high_scores = get_user_meta( $user_id, 'tm_high_scores', true );
		if ( empty( $high_scores ) || ! is_array( $high_scores ) ) {
			$high_scores = array();
		}

		if ( ! isset( $high_scores[ $module ] ) || $score > $high_scores[ $module ] ) {
			$high_scores[ $module ] = $score;
			update_user_meta( $user_id, 'tm_high_scores', $high_scores );
		}

		return rest_ensure_response( array(
			'success' => true,
			'coins' => $current_coins + $coins_earned,
			'high_scores' => $high_scores
		) );
	}
}
