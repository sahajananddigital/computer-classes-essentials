<?php
/**
 * Main plugin class.
 *
 * @package TypingMaster
 */

defined( 'ABSPATH' ) || exit;

/**
 * Typing Master singleton.
 */
class Typing_Master {

	/**
	 * @var self|null
	 */
	private static $instance = null;

	/**
	 * Whether assets should load on this request.
	 *
	 * @var bool
	 */
	private $enqueue_assets = false;

	/**
	 * @return self
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Constructor.
	 */
	private function __construct() {
		add_shortcode( 'typing_master', array( $this, 'render_shortcode' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'register_assets' ) );
		add_action( 'wp_footer', array( $this, 'maybe_enqueue_assets' ), 5 );
		add_filter( 'script_loader_tag', array( $this, 'add_module_type_to_script' ), 10, 3 );

		if ( is_admin() ) {
			require_once TYPING_MASTER_PLUGIN_DIR . 'includes/class-typing-master-admin.php';
			new Typing_Master_Admin();
		}
	}

	/**
	 * Add type="module" to the Vite script.
	 */
	public function add_module_type_to_script( $tag, $handle, $src ) {
		if ( 'typing-master' === $handle ) {
			return '<script type="module" src="' . esc_url( $src ) . '"></script>';
		}
		return $tag;
	}

	/**
	 * Get plugin settings with defaults.
	 *
	 * @return array<string, mixed>
	 */
	public static function get_settings() {
		$defaults = array(
			'duration'     => 60,
			'difficulty'   => 'medium',
			'show_restart' => true,
		);

		$settings = get_option( 'typing_master_settings', array() );
		return wp_parse_args( is_array( $settings ) ? $settings : array(), $defaults );
	}

	/**
	 * Register scripts and styles (enqueue later if needed).
	 */
	public function register_assets() {
		wp_register_style(
			'typing-master',
			TYPING_MASTER_PLUGIN_URL . 'assets/dist/typing-game.css',
			array(),
			TYPING_MASTER_VERSION
		);

		wp_register_script(
			'typing-master',
			TYPING_MASTER_PLUGIN_URL . 'assets/dist/typing-game.js',
			array(),
			TYPING_MASTER_VERSION,
			true
		);
	}

	/**
	 * Enqueue assets when shortcode is present.
	 */
	public function maybe_enqueue_assets() {
		if ( ! $this->enqueue_assets ) {
			return;
		}

		wp_enqueue_style( 'typing-master' );
		wp_enqueue_script( 'typing-master' );
	}

	/**
	 * Shortcode: [typing_master duration="60" difficulty="medium" show_restart="1"]
	 *
	 * @param array<string, string>|string $atts Shortcode attributes.
	 * @return string
	 */
	public function render_shortcode( $atts ) {
		$settings = self::get_settings();

		$show_restart_default = ! empty( $settings['show_restart'] ) ? '1' : '0';

		$atts = shortcode_atts(
			array(
				'duration'      => (string) $settings['duration'],
				'difficulty'    => $settings['difficulty'],
				'show_restart'  => $show_restart_default,
			),
			$atts,
			'typing_master'
		);

		$duration   = max( 15, min( 300, absint( $atts['duration'] ) ) );
		$difficulty = sanitize_key( $atts['difficulty'] );
		if ( ! in_array( $difficulty, array( 'easy', 'medium', 'hard' ), true ) ) {
			$difficulty = 'medium';
		}

		$show_restart = $this->is_truthy_shortcode_flag( $atts['show_restart'] );

		$this->enqueue_assets = true;

		$passages = $this->get_passages( $difficulty );
		$passage = isset( $passages[0] ) ? $passages[0] : '';

		wp_localize_script( 'typing-master', 'typingMasterSettings', array(
			'duration' => $duration,
			'difficulty' => $difficulty,
			'passage' => $passage,
			'show_restart' => $show_restart,
			'module' => isset( $atts['module'] ) ? sanitize_key( $atts['module'] ) : '',
			'restUrl' => esc_url_raw( rest_url( 'typing-master/v1' ) ),
			'restNonce' => wp_create_nonce( 'wp_rest' )
		) );

		ob_start();
		?>
		<div id="typing-master-root"></div>
		<?php
		return (string) ob_get_clean();
	}

	/**
	 * Passage pools by difficulty.
	 *
	 * @param string $difficulty easy|medium|hard.
	 * @return array<int, string>
	 */
	private function get_passages( $difficulty ) {
		$passages = array(
			'easy'   => array(
				'The sun is bright today. Birds sing in the trees. A soft wind moves the leaves. We walk on the path and smile.',
				'Cats nap in warm spots. Dogs run in the park. Kids play games and laugh. Life is good on a calm day.',
				'I like to read books at night. Tea is hot and sweet. Stars shine up in the sky. Sleep comes soon and deep.',
			),
			'medium' => array(
				'Practice makes perfect when learning to type quickly. Focus on accuracy first, then gradually increase your speed without sacrificing precision.',
				'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump!',
				'Technology evolves rapidly, and touch typing remains an essential skill for students, professionals, and anyone who works with computers daily.',
			),
			'hard'   => array(
				'Symphony orchestras frequently juxtapose chromatic motifs with unexpectedly dissonant harmonies; nevertheless, aficionados appreciate the nuanced interplay between rhythm and melody.',
				'Cryptographic algorithms—particularly those employing elliptic-curve Diffie-Hellman key exchanges—underscore the importance of rigorous implementation audits and side-channel resistance.',
				'Quizzical sphinxes, fjord-viewing dwarves, and hex-jousting knaves exemplify pangrammatic extravagance; nonetheless, typists benefit from unconventional vocabulary drills.',
			),
		);

		$pool = isset( $passages[ $difficulty ] ) ? $passages[ $difficulty ] : $passages['medium'];

		/**
		 * Filter passage text used in typing tests.
		 *
		 * @param array<int, string> $pool       Passages for the difficulty level.
		 * @param string             $difficulty Current difficulty key.
		 */
		return apply_filters( 'typing_master_passages', $pool, $difficulty );
	}

	/**
	 * Parse shortcode boolean attributes (1/0, true/false, yes/no, on/off).
	 *
	 * @param mixed $value Raw attribute value.
	 * @return bool
	 */
	private function is_truthy_shortcode_flag( $value ) {
		return in_array(
			strtolower( trim( (string) $value ) ),
			array( '1', 'true', 'yes', 'on' ),
			true
		);
	}
}
