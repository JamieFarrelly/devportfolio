/*!
    Title: Dev Portfolio Template
    Version: 1.2.1
    Last Change: 08/27/2017
    Author: Ryan Fitzgerald
    Repo: https://github.com/RyanFitzgerald/devportfolio-template
    Issues: https://github.com/RyanFitzgerald/devportfolio-template/issues

    Description: This file contains all the scripts associated with the single-page
    portfolio website.
*/

(function($) {

    // Remove no-js class
    $('html').removeClass('no-js');

    // Animate to section when nav is clicked
    $('header a').click(function(e) {

        // Treat as normal link if no-scroll class
        if ($(this).hasClass('no-scroll')) return;

        e.preventDefault();
        var heading = $(this).attr('href');
        var scrollDistance = $(heading).offset().top;

        $('html, body').animate({
            scrollTop: scrollDistance + 'px'
        }, Math.abs(window.pageYOffset - $(heading).offset().top) / 1);

        // Hide the menu once clicked if mobile
        if ($('header').hasClass('active')) {
            $('header, body').removeClass('active');
        }
    });

    // Scroll to top
    $('#to-top').click(function() {
        $('html, body').animate({
            scrollTop: 0
        }, 500);
    });

    // Scroll to first element
    $('#lead-down span').click(function() {
        var scrollDistance = $('#lead').next().offset().top;
        $('html, body').animate({
            scrollTop: scrollDistance + 'px'
        }, 500);
    });

    // Create timeline
    $('#experience-timeline').each(function() {

        $this = $(this); // Store reference to this
        $userContent = $this.children('div'); // user content

        // Create each timeline block
        $userContent.each(function() {
            $(this).addClass('vtimeline-content').wrap('<div class="vtimeline-point"><div class="vtimeline-block"></div></div>');
        });

        // Add icons to each block
        $this.find('.vtimeline-point').each(function() {
            $(this).prepend('<div class="vtimeline-icon"><i class="fa fa-map-marker"></i></div>');
        });

        // Add dates to the timeline if exists
        $this.find('.vtimeline-content').each(function() {
            var date = $(this).data('date');
            if (date) { // Prepend if exists
                $(this).parent().prepend('<span class="vtimeline-date">'+date+'</span>');
            }
        });

    });

    // Open mobile menu
    $('#mobile-menu-open').click(function() {
        $('header, body').addClass('active');
    });

    // Close mobile menu
    $('#mobile-menu-close').click(function() {
        $('header, body').removeClass('active');
    });

    // Send the contact form in the background so that people stay on this page.
    // If Formspree won't accept it that way, the form posts normally and Formspree shows its own page.
    $('#contact-form form').each(function() {

        var form = this;
        var $form = $(form);
        var $button = $form.find('button');
        var $problem = $form.find('.contact-problem');
        var postNormally = false;

        function explain(text) {
            $problem.text(text);
            $button.prop('disabled', false).text('Send');
        }

        $form.submit(function(e) {

            if (postNormally) return;
            e.preventDefault();
            if ($button.prop('disabled')) return;

            var email = $form.find('[name=email]').val();
            $problem.text('');
            $button.prop('disabled', true).text('Sending…');

            $.ajax({
                url: form.action,
                method: 'POST',
                data: $form.serialize(),
                dataType: 'json',
                headers: { Accept: 'application/json' },
                timeout: 20000
            }).always(function(data, status, response) {
                // jQuery passes the response first when a request fails
                response = response && response.status ? response : data;
                if (response.status >= 200 && response.status < 300) return thank(email);
                problem(response);
            });
        });

        function thank(email) {
            var $sent = $('<div class="contact-sent" tabindex="-1"><h3>Thank you, your message has been sent.</h3><p></p></div>');
            $sent.find('p').text('I will reply to ' + email + '.');
            $form.replaceWith($sent);
            $sent.focus();
        }

        function problem(response) {
            if (!response.status) {
                // Offline, or something in the browser blocks it: an ordinary post may still work
                postNormally = true;
                return explain('Your message may not have been sent. Please check your connection, then press Send again.');
            }
            if (response.status === 429 || response.status >= 500) {
                return explain('Your message was not sent because the form service is busy. Please try again in a few minutes.');
            }
            var errors = (response.responseJSON || {}).errors || [];
            if ($.grep(errors, function(error) { return error.field === 'email'; }).length) {
                explain('Your message was not sent. Please check your email address and try again.');
                return $form.find('[name=email]').focus();
            }
            explain('');
            form.submit();
        }
    });

})(jQuery);
