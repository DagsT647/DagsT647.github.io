(() => { // Wraps everything in a function that runs immediately, keeping our variables private
  "use strict"; // Enables strict mode, which catches common coding mistakes

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear(); // Finds the footer's year span and fills it with the current year

  /* ---------- Mobile nav ---------- */
  const toggle = document.querySelector(".nav-toggle"); // Gets the hamburger button
  const nav = document.getElementById("nav"); // Gets the navigation menu

  const closeNav = () => { // Helper function that closes the mobile menu
    nav.classList.remove("open"); // Removes the class that makes the menu visible
    toggle.setAttribute("aria-expanded", "false"); // Tells screen readers the menu is closed
  }; // End of closeNav

  toggle.addEventListener("click", () => { // Runs when the hamburger button is clicked
    const open = nav.classList.toggle("open"); // Adds or removes "open"; returns true if it's now open
    toggle.setAttribute("aria-expanded", String(open)); // Updates the accessibility state to match
  }); // End of click handler
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav)); // Closes the menu after any menu link is clicked
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeNav(); }); // Closes the menu when the Escape key is pressed

  /* ---------- Header shadow on scroll ---------- */
  const header = document.querySelector(".site-header"); // Gets the top bar
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10); // Adds "scrolled" if the page is scrolled more than 10px, otherwise removes it
  window.addEventListener("scroll", onScroll, { passive: true }); // Runs onScroll on every scroll; passive improves scrolling performance
  onScroll(); // Runs once immediately in case the page loads already scrolled

  /* ---------- Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal"); // Collects every element that should fade in
  if ("IntersectionObserver" in window) { // Checks that the browser supports scroll-visibility detection
    const io = new IntersectionObserver((entries) => { // Creates an observer that reports when elements enter the screen
      entries.forEach((entry) => { // Loops through each element that changed visibility
        if (entry.isIntersecting) { // True if the element is now on screen
          entry.target.classList.add("visible"); // Adds the class that triggers the fade-in animation
          io.unobserve(entry.target); // Stops watching it so the animation only happens once
        } // End of if
      }); // End of loop
    }, { threshold: 0.15 }); // Triggers when 15% of the element is visible
    reveals.forEach((el, i) => { // Loops through every reveal element with its index
      el.style.transitionDelay = `${(i % 4) * 80}ms`; // Adds a small staggered delay (0, 80, 160, 240ms) for a cascading effect
      io.observe(el); // Starts watching this element
    }); // End of loop
  } else { // Fallback for old browsers
    reveals.forEach((el) => el.classList.add("visible")); // Simply shows everything immediately
  } // End of if/else

  /* ---------- Active nav link ---------- */
  const links = [...nav.querySelectorAll('a[href^="#"]:not(.nav-cta)')]; // Gets the in-page menu links, excluding the "Get in touch" button
  const sections = links.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean); // Finds the section each link points to, dropping any that don't exist
  if ("IntersectionObserver" in window) { // Only runs if the browser supports the observer
    const spy = new IntersectionObserver((entries) => { // Creates an observer to track which section is in view
      entries.forEach((entry) => { // Loops through changed sections
        if (entry.isIntersecting) { // If this section is now in the middle of the screen
          links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`)); // Highlights only the link that matches this section
        } // End of if
      }); // End of loop
    }, { rootMargin: "-45% 0px -50% 0px" }); // Shrinks the detection zone to a thin band near the screen's middle
    sections.forEach((s) => spy.observe(s)); // Starts watching each section
  } // End of if

  /* ---------- Typing effect ---------- */
  const typedEl = document.getElementById("typed"); // Gets the span in the hero where text is typed
  const phrases = ["Client-focused.", "Solution-driven.", "Ready to get it done."]; // The phrases to cycle through
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // True if the visitor's device asks for less animation

  if (reduceMotion) { // If reduced motion is requested...
    typedEl.textContent = phrases[0]; // ...show the first phrase statically
    typedEl.style.animation = "none"; // ...and stop the blinking cursor
  } else { // Otherwise run the typing animation
    let p = 0, c = 0, deleting = false; // p = current phrase index, c = number of characters shown, deleting = typing direction
    const tick = () => { // One animation step
      const word = phrases[p]; // The phrase currently being typed
      c += deleting ? -1 : 1; // Removes a character when deleting, adds one when typing
      typedEl.textContent = word.slice(0, c); // Shows the first c characters of the phrase
      let delay = deleting ? 40 : 80; // Deleting is faster (40ms) than typing (80ms)
      if (!deleting && c === word.length) { deleting = true; delay = 1600; } // Finished typing: pause 1.6s, then start deleting
      else if (deleting && c === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 400; } // Finished deleting: move to the next phrase (looping back to the first) after a short pause
      setTimeout(tick, delay); // Schedules the next step
    }; // End of tick
    tick(); // Starts the animation
  } // End of if/else

  /* ---------- Contact form ---------- */
  const form = document.getElementById("contact-form"); // Gets the form
  const status = document.getElementById("form-status"); // Gets the area for status messages

  const rules = { // Validation rules; each returns an error message, or "" if the value is fine
    name: (v) => (v.trim().length < 2 ? "Please enter your name." : ""), // Name must have at least 2 characters
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email."), // Email must look like something@something.something
    message: (v) => (v.trim().length < 10 ? "Please tell me a little more (10+ characters)." : ""), // Message must have at least 10 characters
  }; // End of rules

  const validateField = (name) => { // Checks one field and shows or clears its error
    const input = form.elements[name]; // Gets the input by its name
    const msg = rules[name](input.value); // Runs the matching rule on the current value
    input.closest(".field").classList.toggle("invalid", Boolean(msg)); // Adds the red "invalid" style only if there is an error message
    form.querySelector(`.error[data-for="${name}"]`).textContent = msg; // Writes the message (or clears it) in the error span
    return !msg; // Returns true if the field is valid
  }; // End of validateField

  Object.keys(rules).forEach((name) => { // Loops over "name", "email" and "message"
    form.elements[name].addEventListener("blur", () => validateField(name)); // Validates when the user leaves the field
    form.elements[name].addEventListener("input", () => { // Runs on every keystroke
      if (form.elements[name].closest(".field").classList.contains("invalid")) validateField(name); // Re-checks live, but only if the field was already marked invalid so the error clears as soon as it's fixed
    }); // End of input handler
  }); // End of loop

  form.addEventListener("submit", (e) => { // Runs when the form is submitted
    e.preventDefault(); // Stops the browser's default submit (page reload)
    const allValid = Object.keys(rules).map(validateField).every(Boolean); // Validates every field (showing all errors) and checks that all passed
    if (!allValid) { // If anything is invalid...
      status.textContent = "Please fix the highlighted fields."; // ...tell the visitor
      return; // ...and stop here
    } // End of if

    // No backend is connected. This opens the visitor's email app.
    // Replace the address below with Deshawn's real email.
    const to = "your-email@example.com"; // Placeholder recipient address; change this
    const subject = encodeURIComponent(`Message from ${form.elements.name.value.trim()}`); // Builds the email subject, safely encoded for use in a link
    const body = encodeURIComponent( // Builds the email body, safely encoded
      `${form.elements.message.value.trim()}\n\nFrom: ${form.elements.name.value.trim()} (${form.elements.email.value.trim()})` // The message followed by the sender's name and email
    ); // End of body
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`; // Opens the visitor's default email app with the message pre-filled

    status.textContent = "Thank you! Your email app should open so you can send the message."; // Confirms to the visitor
    form.reset(); // Clears the form fields
  }); // End of submit handler
})(); // End of the wrapper function, which is called immediately
