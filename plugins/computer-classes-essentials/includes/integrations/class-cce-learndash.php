<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class CCE_LearnDash_Integration {
    public function __construct() {
        add_filter( 'cce_get_user_courses', array( $this, 'get_user_courses' ), 10, 2 );
    }

    public function get_user_courses( $courses, $user_id ) {
        // Only run if LearnDash is active
        if ( ! function_exists( 'learndash_user_get_enrolled_courses' ) ) {
            return $courses;
        }

        $enrolled_course_ids = learndash_user_get_enrolled_courses( $user_id );
        
        if ( empty( $enrolled_course_ids ) ) {
            return $courses;
        }

        foreach ( $enrolled_course_ids as $course_id ) {
            $course_progress = learndash_course_progress( array(
                'user_id'   => $user_id,
                'course_id' => $course_id,
                'array'     => true
            ) );

            $percentage = isset( $course_progress['percentage'] ) ? $course_progress['percentage'] : 0;
            $status     = ( $percentage >= 100 ) ? 'completed' : 'in-progress';
            
            $courses[] = array(
                'id'         => $course_id,
                'title'      => get_the_title( $course_id ),
                'progress'   => $percentage,
                'status'     => $status,
                'url'        => get_permalink( $course_id ),
                'source'     => 'learndash',
                'icon'       => '🎓', // Default icon
            );
        }

        return $courses;
    }
}
