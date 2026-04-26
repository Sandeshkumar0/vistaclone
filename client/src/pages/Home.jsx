import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { useQuery } from '@tanstack/react-query';
import { getCategories } from '../services/categoryService';

const defaultCategories = [
  {
    name: 'Visiting Cards',
    slug: 'visiting-cards',
    image: '/assets/categories/visiting-cards.jpg',
  },
  {
    name: 'Posters',
    slug: 'posters',
    image: '/assets/categories/posters.jpg',
  },
  {
    name: 'Caps',
    slug: 'caps',
    image: '/assets/categories/caps.jpg',
  },
  {
    name: 'T-Shirts',
    slug: 't-shirts',
    image: '/assets/categories/t-shirts.jpg',
  },
  {
    name: 'Pens',
    slug: 'pens',
    image: '/assets/categories/pens.jpg',
  },
];

export default function Home() {
  const { data: fetchedCategories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const displayCategories = fetchedCategories?.length > 0 ? fetchedCategories : defaultCategories;

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Customise your products
          </h1>
          <p className="mt-4 text-xl text-slate-600">
            Professional printing for your business and personal needs.
          </p>
        </div>
        
        {isLoading && (
          <div className="flex justify-center my-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 justify-center">
          {displayCategories.map((category) => (
            <div key={category.slug || category.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-slate-200 flex flex-col">
              <div className="h-48 overflow-hidden bg-slate-100 shrink-0">
                <img
                  src={category.image || category.imageUrl}
                  alt={category.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://placehold.co/600x400/e2e8f0/64748b?text=${encodeURIComponent(category.name)}`;
                  }}
                />
              </div>
              <div className="p-6 text-center flex flex-col flex-1 justify-between">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">{category.name}</h3>
                <Button as={Link} to={`/product/${category.slug}`} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  Explore
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter Section */}
      <section className="bg-[#f4f4f4] mt-20 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div className="w-full flex justify-center">
              <img 
                src="https://images.unsplash.com/photo-1626786139420-53bc3a72dfd3?auto=format&fit=crop&w=800&q=80" 
                alt="Business Cards Showcase" 
                className="rounded-2xl shadow-sm object-cover h-[280px] w-full"
              />
            </div>
            
            <div className="w-full flex flex-col items-center text-center px-2">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">It's good to be on the list.</h2>
              <p className="text-slate-900 font-medium mb-6 text-[15px]">Get 15% off* your first order when you sign up for our emails</p>
              
              <form className="w-full max-w-[400px] flex flex-col items-center" onSubmit={e => e.preventDefault()}>
                <input 
                  type="email" 
                  placeholder="Subscription email" 
                  className="w-full border border-slate-300 px-4 py-2.5 text-[15px] focus:outline-none focus:border-slate-500 mb-3 bg-white"
                />
                <p className="text-[11px] text-slate-600 mb-5 leading-[1.4] px-2">
                  Yes, I'd like to receive special offer emails from SmartPrint, as well as news about products, services and my designs in progress. Read our <a href="#" className="underline font-medium hover:text-slate-900">Privacy and Cookie policy</a>.
                </p>
                <button type="submit" className="bg-[#e8e8e8] text-slate-400 font-semibold px-12 py-2.5 rounded text-[15px] cursor-not-allowed">
                  Submit
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

