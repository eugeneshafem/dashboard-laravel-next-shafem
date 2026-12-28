import AVFoundation
import AppKit
let url = URL(fileURLWithPath: CommandLine.arguments[1])
let out = CommandLine.arguments[2]
let fps = Double(CommandLine.arguments[3]) ?? 10
let start = Double(CommandLine.arguments.count > 4 ? CommandLine.arguments[4] : "0") ?? 0
let end = Double(CommandLine.arguments.count > 5 ? CommandLine.arguments[5] : "-1") ?? -1
let asset = AVURLAsset(url: url)
let dur = CMTimeGetSeconds(asset.duration)
let track = asset.tracks(withMediaType: .video).first!
print("duration", dur, "size", track.naturalSize, "fps", track.nominalFrameRate)
let gen = AVAssetImageGenerator(asset: asset)
gen.appliesPreferredTrackTransform = true
gen.requestedTimeToleranceBefore = .zero
gen.requestedTimeToleranceAfter = .zero
gen.maximumSize = CGSize(width: 600, height: 1300)
var t = start
let stop = end < 0 ? dur : min(end, dur)
while t < stop {
  if let img = try? gen.copyCGImage(at: CMTime(seconds: t, preferredTimescale: 600), actualTime: nil) {
    let rep = NSBitmapImageRep(cgImage: img)
    let data = rep.representation(using: .png, properties: [:])!
    try! data.write(to: URL(fileURLWithPath: String(format: "%@/f_%06.2f.png", out, t)))
  }
  t += 1.0 / fps
}
