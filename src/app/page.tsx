import Link from 'next/link'
import {
  Printer,
  Download,
  MapPin,
  Shield,
  Truck,
  Star,
  ArrowRight,
  PenTool,
  Users,
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              The Marketplace for
              <br />
              <span className="text-yellow-300">3D Printing</span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Buy stunning 3D designs, get them printed locally, or sell your
              own creations. Connect designers, printers, and buyers in one
              seamless platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/marketplace"
                className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-colors inline-flex items-center justify-center gap-2"
              >
                Browse Designs
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/register"
                className="bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-800 transition-colors border border-blue-500"
              >
                Start Selling
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              A complete ecosystem for 3D printing enthusiasts, designers, and
              print service providers.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Designers */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-8">
              <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-6">
                <PenTool className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                For Designers
              </h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-blue-500 mt-0.5" />
                  Upload your 3D designs
                </li>
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-blue-500 mt-0.5" />
                  Sell as digital downloads
                </li>
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-blue-500 mt-0.5" />
                  Offer printed products
                </li>
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-blue-500 mt-0.5" />
                  Print your own designs if you have a printer
                </li>
              </ul>
              <Link
                href="/become-designer"
                className="mt-6 inline-flex items-center text-blue-600 font-semibold hover:text-blue-700"
              >
                Become a Designer <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {/* Printers */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-8">
              <div className="w-16 h-16 bg-purple-500 rounded-2xl flex items-center justify-center mb-6">
                <Printer className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                For Print Services
              </h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-purple-500 mt-0.5" />
                  Register your 3D printers
                </li>
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-purple-500 mt-0.5" />
                  Set your service area
                </li>
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-purple-500 mt-0.5" />
                  Offer assembly, painting & finishing
                </li>
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-purple-500 mt-0.5" />
                  Handle shipping for customers
                </li>
              </ul>
              <Link
                href="/register-printer"
                className="mt-6 inline-flex items-center text-purple-600 font-semibold hover:text-purple-700"
              >
                Register Printer <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {/* Buyers */}
            <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-2xl p-8">
              <div className="w-16 h-16 bg-pink-500 rounded-2xl flex items-center justify-center mb-6">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                For Buyers
              </h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-pink-500 mt-0.5" />
                  Browse thousands of designs
                </li>
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-pink-500 mt-0.5" />
                  Buy digital files to print yourself
                </li>
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-pink-500 mt-0.5" />
                  Order printed products
                </li>
                <li className="flex items-start gap-2">
                  <Star className="w-5 h-5 text-pink-500 mt-0.5" />
                  Auto-matched to local printers
                </li>
              </ul>
              <Link
                href="/marketplace"
                className="mt-6 inline-flex items-center text-pink-600 font-semibold hover:text-pink-700"
              >
                Start Shopping <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Print3D Market?
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Download className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Digital Downloads</h3>
              <p className="text-gray-600">
                Get instant access to 3D model files for your own printer
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Local Printing</h3>
              <p className="text-gray-600">
                Orders automatically route to nearby print services
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Quality Assured</h3>
              <p className="text-gray-600">
                Printers verify quality before shipping your order
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Full Service</h3>
              <p className="text-gray-600">
                Assembly, painting, and shipping all handled
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of designers and printers already on the platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-colors"
            >
              Create Free Account
            </Link>
            <Link
              href="/marketplace"
              className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/10 transition-colors"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Printer className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-xl text-white">
                  Print3D Market
                </span>
              </div>
              <p className="text-sm">
                The complete marketplace for 3D printing designs and services.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Marketplace</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/marketplace" className="hover:text-white">
                    Browse Designs
                  </Link>
                </li>
                <li>
                  <Link href="/printers" className="hover:text-white">
                    Find Printers
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace?category=trending" className="hover:text-white">
                    Trending
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">For Creators</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/become-designer" className="hover:text-white">
                    Sell Designs
                  </Link>
                </li>
                <li>
                  <Link href="/register-printer" className="hover:text-white">
                    Register Printer
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-white">
                    Dashboard
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/help" className="hover:text-white">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2024 Print3D Market. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
