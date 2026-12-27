// swift-tools-version: 5.7
// Root manifest so Swift Package Manager can install this repository by URL + semver tag
// (Xcode: File → Add Package Dependencies → https://github.com/hitechcloudvn/vietqr-core-sdk).
// The sources stay in sdks/swift; sdks/swift/Package.swift is kept for local development.
import PackageDescription

let package = Package(
    name: "VietQR",
    platforms: [.iOS(.v13), .macOS(.v10_15), .tvOS(.v13), .watchOS(.v6)],
    products: [.library(name: "VietQR", targets: ["VietQR"])],
    targets: [
        .target(name: "VietQR", path: "sdks/swift/Sources/VietQR"),
        .testTarget(name: "VietQRTests", dependencies: ["VietQR"], path: "sdks/swift/Tests/VietQRTests"),
    ]
)
