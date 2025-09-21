export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-8">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
          🚗 Kupi Auto - BiH Marketplace
        </h1>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Dobrodošli!</h2>
          <p className="text-gray-600 mb-4">
            Najveća platforma za kupovinu i prodaju vozila u Bosni i Hercegovini.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800">Automobili</h3>
              <p className="text-sm text-blue-600">Pronađite savršen auto</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800">Motocikli</h3>
              <p className="text-sm text-green-600">Dvotočkaši za sve ukuse</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-800">Komercijalna</h3>
              <p className="text-sm text-purple-600">Vozila za posao</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}