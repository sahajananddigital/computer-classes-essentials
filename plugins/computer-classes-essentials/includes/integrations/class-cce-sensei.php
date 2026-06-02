<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class CCE_Sensei_Integration {
    public function __construct() {
        add_filter( 'cce_get_user_courses', array( $this, 'get_user_courses' ), 10, 2 );
    }

    public function get_user_courses( $courses, $user_id ) {
        // Only run if Sensei is active
        if ( ! function_exists( 'Sensei' ) && ! class_exists( 'Sensei_Main' ) ) {
            return $courses;
        }

        // Fetch user courses using Sensei's API
        // Sensei_Utils::sensei_get_user_courses() is deprecated in newer versions, 
        // relying on Sensei_Course::get_user_courses() or standard WP Queries.
        // For broad compatibility, we will query courses where the user is a learner.
        
        $args = array(
            'post_type'      => 'course',
            'post_status'    => 'publish',
            'posts_per_page' => -1,
            'meta_query'     => array(
                array(
                    'key'     => '_learner_' . $user_id,
                    'compare' => 'EXISTS',
                ),
            ),
        );

        // Fallback query if meta _learner_{id} isn't used
        if ( class_exists( 'Sensei_Course' ) && method_exists( 'Sensei_Course', 'get_enrolled_courses' ) ) {
            $enrolled = Sensei_Course::get_enrolled_courses( $user_id );
        } else {
            $enrolled = get_posts( $args );
        }

        if ( empty( $enrolled ) ) {
            return $courses;
        }

        foreach ( $enrolled as $course ) {
            $course_id = is_object( $course ) ? $course->ID : $course;
            
            // Sensei specific progress logic
            $progress   = 0;
            $status     = 'in-progress';
            
            if ( class_exists( 'Sensei_Utils' ) && method_exists( 'Sensei_Utils', 'sensei_get_course_progress' ) ) {
                 $progress = Sensei_Utils::sensei_get_course_progress( $course_id, $user_id );
            }
            
            if ( class_exists( 'Sensei_Utils' ) && method_exists( 'Sensei_Utils', 'user_completed_course' ) ) {
                if ( Sensei_Utils::user_completed_course( $course_id, $user_id ) ) {
                    $status = 'completed';
                    $progress = 100;
                }
            }

            $courses[] = array(
                'id'         => $course_id,
                'title'      => get_the_title( $course_id ),
                'progress'   => $progress,
                'status'     => $status,
                'url'        => get_permalink( $course_id ),
                'source'     => 'sensei',
                'icon'       => '📚', // Default icon for Sensei
            );
        }

        return $courses;
    }
}
