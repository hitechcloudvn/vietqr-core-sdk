// swift-tools-version: 5.7
import PackageDescription

let package = Package(
    name: "VietQR",
    platforms: [
        .iOS(.v13),
        .macOS(.v10_15),
        .tvOS(.v13),
        .watchOS(.v6)
    ],
    products: [
        .library(
            name: "VietQR",
            targets: ["VietQR"]
        ),
    ],
    dependencies: [],
    targets: [
        .target(
            name: "VietQR",
            dependencies: []
        ),
        .testTarget(
            name: "VietQRTests",
            dependencies: ["VietQR"]
        ),
    ]
)
