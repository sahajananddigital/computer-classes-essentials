<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class CCE_Student_Dashboard extends Abstract_CCE_Module {

    protected $id = 'student_dashboard';

    public function init() {
        add_shortcode( 'cce_student_dashboard', array( $this, 'render_dashboard' ) );
        add_action( 'wp_enqueue_scripts', array( $this, 'enqueue_assets' ) );
    }

    public function enqueue_assets() {
        // We only really need to enqueue this if the shortcode is on the page, 
        // but for simplicity we can register it and let the shortcode enqueue it.
        wp_register_style( 'cce-dashboard-style', CCE_PLUGIN_URL . 'assets/css/dashboard.css', array(), CCE_VERSION );
    }

    public function render_dashboard( $atts ) {
        wp_enqueue_style( 'cce-dashboard-style' );
        
        $user_id = get_current_user_id();
        
        // Fetch courses from active integrations
        $courses = apply_filters( 'cce_get_user_courses', array(), $user_id );
        
        // Compute stats
        $completed_courses   = 0;
        $in_progress_courses = 0;
        $certificates_earned = 0; // Assuming 1 certificate per completed course for now
        
        if ( ! empty( $courses ) ) {
            foreach ( $courses as $course ) {
                if ( $course['status'] === 'completed' ) {
                    $completed_courses++;
                    $certificates_earned++;
                } else {
                    $in_progress_courses++;
                }
            }
        } else {
            // Mock data for demonstration purposes if no real data is found
            $completed_courses = 3;
            $in_progress_courses = 2;
            $certificates_earned = 1;
            $courses = array(
                array(
                    'title'    => __( 'Introduction to Web Development', 'computer-classes-essentials' ),
                    'progress' => 75,
                    'url'      => '#',
                    'icon'     => '💻',
                    'source'   => 'mock'
                ),
                array(
                    'title'    => __( 'UI/UX Design Masterclass', 'computer-classes-essentials' ),
                    'progress' => 30,
                    'url'      => '#',
                    'icon'     => '🎨',
                    'source'   => 'mock'
                )
            );
        }
        
        ob_start();
        ?>
        <div class="cce-dashboard-wrapper">
            <div class="cce-dashboard-content">
                <div class="cce-dashboard-header">
                    <div>
                        <h2><?php esc_html_e( 'Student Progress', 'computer-classes-essentials' ); ?></h2>
                        <p><?php esc_html_e( 'Welcome back! Here are your current statistics.', 'computer-classes-essentials' ); ?></p>
                    </div>
                </div>

                <div class="cce-stats-grid">
                    <div class="cce-stat-card">
                        <div class="cce-stat-icon">🎓</div>
                        <div class="cce-stat-value"><?php echo esc_html( $completed_courses ); ?></div>
                        <div class="cce-stat-label"><?php esc_html_e( 'Completed Courses', 'computer-classes-essentials' ); ?></div>
                    </div>
                    <div class="cce-stat-card">
                        <div class="cce-stat-icon">🚀</div>
                        <div class="cce-stat-value"><?php echo esc_html( $in_progress_courses ); ?></div>
                        <div class="cce-stat-label"><?php esc_html_e( 'In Progress', 'computer-classes-essentials' ); ?></div>
                    </div>
                    <div class="cce-stat-card">
                        <div class="cce-stat-icon">🏆</div>
                        <div class="cce-stat-value"><?php echo esc_html( $certificates_earned ); ?></div>
                        <div class="cce-stat-label"><?php esc_html_e( 'Certificates', 'computer-classes-essentials' ); ?></div>
                    </div>
                </div>

                <div class="cce-courses-section">
                    <h3><?php esc_html_e( 'Your Courses', 'computer-classes-essentials' ); ?></h3>
                    <div class="cce-course-list">
                        
                        <?php foreach ( $courses as $course ) : ?>
                        <div class="cce-course-item">
                            <div class="cce-course-info">
                                <div class="cce-course-icon"><?php echo esc_html( isset( $course['icon'] ) ? $course['icon'] : '📘' ); ?></div>
                                <div class="cce-course-details">
                                    <h4><?php echo esc_html( $course['title'] ); ?></h4>
                                    <p><?php printf( esc_html__( 'Provided by %s', 'computer-classes-essentials' ), ucfirst( $course['source'] ) ); ?></p>
                                </div>
                            </div>
                            <div class="cce-course-progress">
                                <div class="cce-progress-bar-container">
                                    <div class="cce-progress-bar" style="width: <?php echo esc_attr( $course['progress'] ); ?>%;"></div>
                                </div>
                                <span style="font-size: 0.8rem; color: var(--cce-text-light); display: block; margin-top: 5px; text-align: right;"><?php echo esc_html( $course['progress'] ); ?>%</span>
                            </div>
                            <div class="cce-course-action">
                                <a href="<?php echo esc_url( $course['url'] ); ?>" class="cce-action-btn"><?php esc_html_e( 'Continue', 'computer-classes-essentials' ); ?></a>
                            </div>
                        </div>
                        <?php endforeach; ?>

                    </div>
                </div>
            </div>
        </div>
        <?php
        return ob_get_clean();
    }
}
