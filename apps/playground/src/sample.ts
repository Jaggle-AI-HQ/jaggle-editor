/**
 * What the playground document starts with before anything is saved: the
 * "Launch messaging" page the Doop frames draw (canvas "Jaggle Redesign",
 * page Editor), so each block can be checked against its frame.
 */
export const SAMPLE_HTML = `
<h2>In one line</h2>
<p>The new Peakline site shows what we do in ten seconds: plan, book and run group treks across Bhutan.</p>
<h2>Key messages</h2>
<ul>
  <li>Every trek has one plan the whole group can see.</li>
  <li>Book guides, permits and places to stay in a single checkout.</li>
  <li>Live updates on the trail, even when the signal drops.</li>
</ul>
<h2>Proof points</h2>
<p>Since the beta, <b>38 groups booked a whole trek in one go</b>. Read the <a href="https://example.com/booking-notes">booking flow test notes</a> before you quote numbers.</p>
<blockquote>The first morning sets the pace for the whole trek. Start slow.</blockquote>
<h2>Launch tasks</h2>
<ul __lexicallisttype="check">
  <li role="checkbox" aria-checked="true">Write the homepage hero copy</li>
  <li role="checkbox" aria-checked="false">Shoot the Druk Path photos at first light</li>
  <li role="checkbox" aria-checked="false">Translate the booking flow into Dzongkha</li>
</ul>
<h2>Treks</h2>
<table>
  <tr><th>Trek</th><th>Days</th><th>Lead guide</th><th>Price per person</th></tr>
  <tr><td>Druk Path</td><td>6</td><td>Pema Wangchuk</td><td>Nu 48,000</td></tr>
  <tr><td>Jomolhari base camp</td><td>9</td><td>Tashi Dorji</td><td>Nu 72,000</td></tr>
  <tr><td>Bumthang cultural</td><td>4</td><td>Pelden Lhamo</td><td>Nu 31,500</td></tr>
</table>
<h2>Booking payload</h2>
<pre><code class="language-json">{
  "trek": "Druk Path",
  "days": 6,
  "price": 48000
}</code></pre>
<p></p>
`;
