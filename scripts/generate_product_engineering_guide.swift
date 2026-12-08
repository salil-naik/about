import Foundation
import CoreGraphics
import CoreText

let output = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "output/pdf/product-engineering-instructor-guide-revised.pdf"
let url = URL(fileURLWithPath: output)
try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
let page = CGRect(x: 0, y: 0, width: 595.28, height: 841.89)
var mediaBox = page
guard let context = CGContext(url as CFURL, mediaBox: &mediaBox, nil) else { fatalError("Could not create PDF") }

let ink = CGColor(red: 0.10, green: 0.16, blue: 0.20, alpha: 1)
let teal = CGColor(red: 0.02, green: 0.43, blue: 0.42, alpha: 1)
let muted = CGColor(red: 0.37, green: 0.43, blue: 0.46, alpha: 1)
let line = CGColor(red: 0.82, green: 0.86, blue: 0.86, alpha: 1)
let soft = CGColor(red: 0.94, green: 0.97, blue: 0.96, alpha: 1)
let left: CGFloat = 50
let width: CGFloat = page.width - 100
var top: CGFloat = 0
var number = 0

@discardableResult
func draw(_ text: String, x: CGFloat = left, y: CGFloat? = nil, width w: CGFloat = width, size: CGFloat = 10.5, bold: Bool = false, color: CGColor = ink) -> CGFloat {
  let font = CTFontCreateWithName((bold ? "Helvetica-Bold" : "Helvetica") as CFString, size, nil)
  let attributes: [NSAttributedString.Key: Any] = [
    NSAttributedString.Key(kCTFontAttributeName as String): font,
    NSAttributedString.Key(kCTForegroundColorAttributeName as String): color,
  ]
  let attributed = NSAttributedString(string: text, attributes: attributes)
  let setter = CTFramesetterCreateWithAttributedString(attributed)
  let height = ceil(CTFramesetterSuggestFrameSizeWithConstraints(setter, CFRangeMake(0, 0), nil, CGSize(width: w, height: 1000), nil).height) + 3
  let origin = y ?? top
  let rect = CGRect(x: x, y: page.height - origin - height, width: w, height: height)
  let frame = CTFramesetterCreateFrame(setter, CFRangeMake(0, 0), CGPath(rect: rect, transform: nil), nil)
  CTFrameDraw(frame, context)
  return height
}

func text(_ value: String, size: CGFloat = 10.5, bold: Bool = false, color: CGColor = ink, gap: CGFloat = 9) {
  top += draw(value, size: size, bold: bold, color: color) + gap
}

func rule(_ gap: CGFloat = 12) {
  context.setStrokeColor(line)
  context.setLineWidth(0.7)
  context.move(to: CGPoint(x: left, y: page.height - top))
  context.addLine(to: CGPoint(x: left + width, y: page.height - top))
  context.strokePath()
  top += gap
}

func section(_ title: String) {
  top += 8
  text(title.uppercased(), size: 11, bold: true, color: teal, gap: 13)
}

func row(_ when: String, _ what: String) {
  let rowHeight = max(draw(what, x: left + 95, y: top, width: width - 95, size: 10.3), 14) + 9
  draw(when, x: left, y: top, width: 86, size: 10, bold: true, color: teal)
  top += rowHeight
  rule(9)
}

func bullet(_ value: String) {
  let height = draw("•", x: left, y: top, width: 14, size: 11, bold: true, color: teal)
  let bodyHeight = draw(value, x: left + 17, y: top, width: width - 17, size: 10.4)
  top += max(height, bodyHeight) + 8
}

func begin(_ chapter: String, _ title: String, _ subtitle: String) {
  number += 1
  context.beginPDFPage(nil)
  context.setFillColor(teal)
  context.fill(CGRect(x: 0, y: page.height - 8, width: page.width, height: 8))
  draw("SALIL NAIK / LEARN", x: left, y: 33, width: 220, size: 8.5, bold: true, color: teal)
  draw("INSTRUCTOR GUIDE / DEC 2026", x: 345, y: 33, width: 200, size: 8, color: muted)
  top = 76
  text(chapter.uppercased(), size: 10, bold: true, color: teal, gap: 10)
  text(title, size: 25, bold: true, gap: 12)
  text(subtitle, size: 11.5, color: muted, gap: 18)
}

func end() {
  context.setStrokeColor(line)
  context.move(to: CGPoint(x: left, y: 47))
  context.addLine(to: CGPoint(x: left + width, y: 47))
  context.strokePath()
  draw("INTERNAL / BEGINNER-FIRST COHORT", x: left, y: page.height - 34, width: 350, size: 8, color: muted)
  draw(String(format: "%02d", number), x: 515, y: page.height - 34, width: 30, size: 8, bold: true, color: teal)
  context.endPDFPage()
}

begin("01 / Course map", "Nine days of product engineering", "Five live classes, 60 minutes each. Classes 1 and 2 are free; Classes 3–5 are paid. Demo day closes the cohort.")
text("Teaching objective", size: 11, bold: true, color: teal)
text("Help beginners publish a useful app with AI, then build a focused product with sound design, one real data flow, user feedback and a demonstrable improvement.", gap: 17)
section("Confirmed calendar")
row("SAT / DEC 12", "Class 1 (free): build and publish a first app.")
row("SUN / DEC 13", "Class 2 (free): add a feature, debug, make the UI consistent and republish.")
row("TUE / DEC 15", "Class 3 (paid): research a problem, prioritize one feature and design a capstone screen.")
row("THU / DEC 17", "Class 4 (paid): build one real feature and deploy a beta.")
row("SAT / DEC 19", "Class 5 (paid): use feedback and a product signal to ship an improvement and report the result.")
row("SUN / DEC 20", "Demo day: selected live demos, feedback and awards.")
section("The promise")
bullet("The free classes stand alone: every attendee should leave with a live app and then a visibly improved second version.")
bullet("The paid classes guide students through their own small product, from scoped plan to beta to one evidence-based improvement.")
bullet("There are no scheduled bonus workshops. Between-class building is self-paced; plan for roughly 14–21 hours across the cohort.")
end()

begin("02 / Free Class 1 · Dec 12", "Build and publish your first app", "Outcome: a mobile-friendly app with one working interaction and a public link before the hour ends.")
section("60-minute run of show")
row("00–05", "Introduce the outcome and show the finished example.")
row("05–10", "Show the chosen AI builder: prompt, preview, edit and publish. Confirm everyone can follow.")
row("10–25", "Build one shared example together, such as an expense tracker or restaurant ordering app.")
row("25–38", "Add a meaningful interaction: expense entry and total, or menu and cart. Test it live.")
row("38–48", "Personalize the visual design and check the mobile layout. Change one thing at a time.")
row("48–57", "Publish, open the URL on a phone and test the core flow. Use a backup path for blocked students.")
row("57–60", "Show a few student links and preview how Class 2 will improve the same apps.")
section("Instructor preparation")
bullet("Pick one app and one tool. Test free access, sign-up, quotas and publishing from a new account.")
bullet("Prepare a starter prompt, working example, screenshots and backup URL. Avoid live installs, API keys and databases.")
bullet("Rehearse the build in 20 minutes. Have a helper or a clear support route for anyone who falls behind.")
section("Success check")
text("Each student has a working core interaction and a live link. Ask them to keep that link for tomorrow. Overnight homework is optional, never a prerequisite for Class 2.")
end()

begin("03 / Free Class 2 · Dec 13", "Improve and republish your app", "Outcome: a visibly better app, with one feature added, one bug fixed and a more consistent interface.")
section("60-minute run of show")
row("00–05", "Open a few Class 1 apps. Students can use the shared example if they did not publish.")
row("05–13", "Compare vague and structured requests: audience, feature, constraints and expected result.")
row("13–28", "Add one useful feature to the existing app. Check that the original interaction still works.")
row("28–39", "Introduce a deliberate bug. Investigate with AI, explain the cause and verify the fix.")
row("39–49", "Reuse one UI element, set a few consistent colors and type styles, then test the flow on a phone.")
row("49–55", "Republish version two. Compare before and after and collect student links.")
row("55–60", "Show the gap between a prototype and a product. Explain the paid capstone, fee, dates and decision point.")
section("Instructor preparation")
bullet("Prepare before-and-after prompts, a safe broken example, one reusable UI element and two simple style choices.")
bullet("Test a fallback starter app for students who missed Class 1 or could not publish.")
bullet("Have the enrollment link, price, payment method and refund/access terms ready. Keep the pitch to five minutes.")
section("Success check")
text("Students can show a published second version and explain the new feature, bug fix and visual improvement. Invite them to bring one idea for their own product to Class 3.")
end()

begin("04 / Paid Class 3 · Dec 15", "Research and design your product", "Outcome: a researched capstone plan, one prioritized feature, a core flow and a first screen.")
section("60-minute run of show")
row("00–10", "Research a user problem and existing solutions with AI; check the sources and note assumptions.")
row("10–20", "Compare possible features by user impact and effort. Choose one core feature and a success signal.")
row("20–32", "Write a one-page plan and map the main user path, including one failure path.")
row("32–50", "Apply a few UX principles to one capstone screen. Show a before-and-after revision live.")
row("50–60", "Break the build into small tasks, identify the hardest feature and set the next milestone.")
section("Instructor preparation")
bullet("Bring a source-checked research example, impact-versus-effort worksheet, one-page plan and user-flow templates.")
bullet("Prepare a flawed interface, references and a starter screen for the live design revision.")
bullet("Prepare one capstone example narrow enough to ship by December 20.")
section("Checkpoint")
text("A short research summary, prioritized feature, one-page plan, simple flow and first screen. Keep architecture at sketch level.")
end()

begin("05 / Paid Class 4 · Dec 17", "Build a real feature and launch", "Outcome: a live beta with one relevant end-to-end feature that another person can try.")
section("60-minute run of show")
row("00–10", "Trace one request from browser to API or data service and back.")
row("10–30", "Build one prepared data flow. If external services fail, use the mock fallback.")
row("30–40", "Add loading, empty and error states; explain where secrets and access rules belong.")
row("40–53", "Deploy the beta and smoke test its core interaction on desktop and mobile.")
row("53–60", "Resolve the top blocker and set a narrow testing task for the next two days.")
section("Instructor preparation")
bullet("Bring a preconfigured repository, service, synthetic data and mock fallback. Verify quotas and permissions.")
bullet("Prepare the deployment path and one known failure to debug. Keep deeper Git, DNS and performance topics in supplementary notes.")
section("Checkpoint")
text("A beta URL and one working data flow, or a justified local-only design. Ask three people to try the core flow and record friction before Class 5.")
end()

begin("06 / Paid Class 5 · Dec 19", "Learn from users and improve", "Outcome: one shipped improvement, a one-page outcome report and a demo-ready submission.")
section("60-minute run of show")
row("00–10", "Review notes from three people trying the beta; identify the point where they struggled.")
row("10–22", "Define one activation event. Read a simple funnel using prepared data, and explain small-sample limits.")
row("22–35", "Compare the signal with observed feedback; form one hypothesis and choose a focused change.")
row("35–49", "Implement and publish a focused improvement. Verify that the core flow still works.")
row("49–60", "Draft a one-page outcome report and demo outline: problem, evidence, change, result, next step.")
section("Instructor preparation")
bullet("Bring synthetic analytics, a working funnel, three user-test notes and one before-and-after example.")
bullet("Prepare an outcome-report template, submission form and demo rubric. Use observed feedback when event data is thin.")
section("Checkpoint")
text("Submit the live URL, one-page outcome report and short recorded demo by the end of December 19. The report explains what users struggled with, what changed and what evidence supports it.")
end()

begin("07 / Capstone & demo", "Finish one useful product", "The capstone is a narrow proof of product thinking and iteration, not a large feature checklist.")
section("Minimum submission · Dec 19")
bullet("Live URL and source repository or export, with a short explanation of the user and problem.")
bullet("One working core feature, basic mobile usability, and useful loading or error feedback where relevant.")
bullet("A short user flow or one-page plan, notes from three people trying the product, one meaningful product signal and one shipped improvement.")
bullet("A one-page outcome report and recorded demo: problem, evidence, change, result and next step. Observed feedback can substitute for thin analytics.")
section("Demo day · Sunday, Dec 20")
text("Plan 90–120 minutes. Give every student feedback; select live demos based on attendance and available time. Show the problem, live product, user evidence, one change and its result. Confirm guests, prizes and the judging rubric before announcing them.", gap: 18)
section("Suggested judging lens")
row("USEFULNESS", "Does it solve a clear problem for a real user?")
row("UX", "Can someone understand and complete the core flow?")
row("ENGINEERING", "Does the main feature work reliably enough to demonstrate?")
row("ITERATION", "Did testing lead to a visible, sensible improvement?")
end()

begin("08 / Launch checklist", "Prepare before Class 1", "Remove avoidable friction before the first live session. Student outcomes matter more than slide coverage.")
section("Before Saturday, December 12")
bullet("Finalize the first app and AI builder; test free quotas, account creation, mobile access and publishing.")
bullet("Send the setup guide, confirmed class dates, meeting link, time zone and support route.")
bullet("Rehearse both free classes with a beginner. Prepare prompts, examples, backups and troubleshooting notes.")
bullet("Confirm price, payment link, refund and recording terms before the Class 2 close. The first two classes must remain useful without payment.")
bullet("Prepare a submission form, research worksheet, user-test notes template, one-page outcome report and a way to collect app links.")
section("During the free classes")
bullet("Track who published a first app, who returned for Class 2 and who published an improved version. These are learning checks, not conversion promises.")
bullet("Ask what blocked students and adapt the paid-class support plan accordingly.")
section("Still to decide")
text("Choose the first app and AI builder; confirm class clock times and time zone, final price and payment details, support staffing, guest judges and prizes. The dates and sequence in this guide match the current December 12–20 Learn cohort.")
end()

context.closePDF()
print(output)
