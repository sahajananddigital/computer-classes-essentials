<?php
/**
 * Admin settings page.
 *
 * @package TypingMaster
 */

defined( 'ABSPATH' ) || exit;

/**
 * Typing Master admin.
 */
class Typing_Master_Admin {

	/**
	 * Constructor.
	 */
	public function __construct() {
		add_action( 'admin_menu', array( $this, 'add_menu' ) );
		add_action( 'admin_init', array( $this, 'register_settings' ) );
	}

	/**
	 * Add settings submenu.
	 */
	public function add_menu() {
		add_options_page(
			__( 'Typing Master', 'typing-master' ),
			__( 'Typing Master', 'typing-master' ),
			'manage_options',
			'typing-master',
			array( $this, 'render_page' )
		);
	}

	/**
	 * Register settings.
	 */
	public function register_settings() {
		register_setting(
			'typing_master',
			'typing_master_settings',
			array( $this, 'sanitize_settings' )
		);

		add_settings_section(
			'typing_master_defaults',
			__( 'Default test options', 'typing-master' ),
			array( $this, 'render_section' ),
			'typing-master'
		);

		add_settings_field(
			'duration',
			__( 'Test duration (seconds)', 'typing-master' ),
			array( $this, 'field_duration' ),
			'typing-master',
			'typing_master_defaults'
		);

		add_settings_field(
			'difficulty',
			__( 'Difficulty', 'typing-master' ),
			array( $this, 'field_difficulty' ),
			'typing-master',
			'typing_master_defaults'
		);

		add_settings_field(
			'show_restart',
			__( 'Show restart controls', 'typing-master' ),
			array( $this, 'field_show_restart' ),
			'typing-master',
			'typing_master_defaults'
		);
	}

	/**
	 * Sanitize settings input.
	 *
	 * @param array<string, mixed>|mixed $input Raw input.
	 * @return array<string, mixed>
	 */
	public function sanitize_settings( $input ) {
		$input = is_array( $input ) ? $input : array();

		return array(
			'duration'     => max( 15, min( 300, absint( $input['duration'] ?? 60 ) ) ),
			'difficulty'   => in_array( $input['difficulty'] ?? '', array( 'easy', 'medium', 'hard' ), true )
				? $input['difficulty']
				: 'medium',
			'show_restart' => ! empty( $input['show_restart'] ),
		);
	}

	/**
	 * Section description.
	 */
	public function render_section() {
		echo '<p>' . esc_html__( 'These defaults apply to the [typing_master] shortcode. Override per page with shortcode attributes.', 'typing-master' ) . '</p>';
	}

	/**
	 * Duration field.
	 */
	public function field_duration() {
		$settings = Typing_Master::get_settings();
		?>
		<input
			type="number"
			name="typing_master_settings[duration]"
			value="<?php echo esc_attr( (string) $settings['duration'] ); ?>"
			min="15"
			max="300"
			step="15"
		/>
		<p class="description"><?php esc_html_e( 'Between 15 and 300 seconds.', 'typing-master' ); ?></p>
		<?php
	}

	/**
	 * Difficulty field.
	 */
	public function field_difficulty() {
		$settings = Typing_Master::get_settings();
		$options  = array(
			'easy'   => __( 'Easy', 'typing-master' ),
			'medium' => __( 'Medium', 'typing-master' ),
			'hard'   => __( 'Hard', 'typing-master' ),
		);
		?>
		<select name="typing_master_settings[difficulty]">
			<?php foreach ( $options as $value => $label ) : ?>
				<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $settings['difficulty'], $value ); ?>>
					<?php echo esc_html( $label ); ?>
				</option>
			<?php endforeach; ?>
		</select>
		<?php
	}

	/**
	 * Show restart field.
	 */
	public function field_show_restart() {
		$settings = Typing_Master::get_settings();
		?>
		<label>
			<input
				type="checkbox"
				name="typing_master_settings[show_restart]"
				value="1"
				<?php checked( ! empty( $settings['show_restart'] ) ); ?>
			/>
			<?php esc_html_e( 'Show the Try again button and keyboard restart after each run', 'typing-master' ); ?>
		</label>
		<?php
	}

	/**
	 * Settings page markup.
	 */
	public function render_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		?>
		<div class="wrap">
			<h1><?php echo esc_html( get_admin_page_title() ); ?></h1>
			<form action="options.php" method="post">
				<?php
				settings_fields( 'typing_master' );
				do_settings_sections( 'typing-master' );
				submit_button();
				?>
			</form>
			<hr />
			<h2><?php esc_html_e( 'Usage', 'typing-master' ); ?></h2>
			<p><?php esc_html_e( 'Add the typing test to any post or page:', 'typing-master' ); ?></p>
			<code>[typing_master]</code>
			<p><?php esc_html_e( 'Optional attributes:', 'typing-master' ); ?></p>
			<code>[typing_master duration="90" difficulty="hard" show_restart="0"]</code>
		</div>
		<?php
	}
}
