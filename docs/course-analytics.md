# Course page funnels

The website sends pseudonymous browser events to the Mixpanel project opened for this setup (project `2491713`). A random browser ID links funnel steps across visits. No form values, email addresses, phone numbers, or URL query parameters are included. Events are sent only in production builds.

| `/learn` event | `/course` event | Meaning |
| --- | --- | --- |
| Learn Visited | Course Visited | Page loaded |
| Learn Waitlist Clicked | Course Waitlist Clicked | A navigation, hero, or enrollment card link to the form was clicked |
| Learn Waitlist Submitted | Course Waitlist Submitted | The valid form was submitted; the API may still reject it |
| Learn Waitlist Joined | Course Waitlist Joined | The waitlist API confirmed success |

Create a separate Mixpanel funnel for each page in the order shown. Use **unique users** to see how many visitors did not click a waitlist link, and use the later steps to find form drop-off. The `placement` property on click events distinguishes navigation, hero, and enrollment card clicks. A visitor who scrolls to the form and submits directly can skip the click step, so compare visits to successful signups separately as well.

Browser tracking can be blocked by privacy tools. Mixpanel counts will be directional and may differ from Vercel Analytics or the waitlist databases. Events begin collecting after the website is deployed with this code; historical visits cannot be recovered.
