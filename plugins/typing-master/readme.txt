=== Typing Master ===
Contributors: multidots
Tags: typing, typing test, wpm, speed test, education
Requires at least: 5.8
Tested up to: 6.8
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Embed a typing speed test on any WordPress page with WPM, accuracy, and error tracking.

== Description ==

Typing Master adds an interactive typing test to your site via a simple shortcode. Visitors see live stats (time, WPM, accuracy, errors) while they type, then get a summary when the timer ends or they finish the passage.

**Features**

* Timed tests (15–300 seconds)
* Three difficulty levels with built-in passages
* Live character highlighting (correct, incorrect, current)
* WPM and accuracy calculations
* Accessible markup and keyboard-friendly controls
* Settings page under Settings → Typing Master

== Installation ==

1. Upload the `typing-master` folder to `/wp-content/plugins/`
2. Activate the plugin through the **Plugins** menu in WordPress
3. Add `[typing_master]` to any post or page

== Usage ==

Basic shortcode:

`[typing_master]`

With options:

`[typing_master duration="90" difficulty="hard" show_restart="0"]`

* **duration** — Test length in seconds (15–300)
* **difficulty** — `easy`, `medium`, or `hard`
* **show_restart** — `1`, `0`, `yes`, or `no` (Try again button and keyboard restart)

Default values can be set under **Settings → Typing Master**.

== Frequently Asked Questions ==

= Can I use custom passages? =

Developers can filter passages with the `typing_master_passages` hook in PHP.

== Changelog ==

= 1.0.0 =
* Initial release
