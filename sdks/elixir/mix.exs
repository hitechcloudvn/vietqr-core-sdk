defmodule VietQR.MixProject do
  use Mix.Project

  def project do
    [
      app: :vietqr,
      version: "2.0.0",
      elixir: "~> 1.14",
      start_permanent: Mix.env() == :prod,
      deps: deps(),
      description: "Official VietQR and VNPay SDK for Elixir / Phoenix Framework",
      package: package()
    ]
  end

  def application do
    [extra_applications: [:logger, :crypto]]
  end

  defp deps do
    []
  end

  defp package do
    [
      licenses: ["MIT"],
      links: %{"GitHub" => "https://github.com/hitechcloud-vietnam/vietqr-core-sdk"}
    ]
  end
end
