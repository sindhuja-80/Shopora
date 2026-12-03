import { Alert, Button, CircularProgress } from '@mui/material'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { getProducts } from '../../../api/products'
import CategoryGrid from './CategoryGrid'
import Deal from './Deal/Deal'
import ElectricCategory from './ElectricCategory/ElectricCategory'
import ShopByCategory from './ShopByCategory/ShopByCategory'
import Storefront from '@mui/icons-material/Storefront'
import ProductCard from '../Product/ProductCard'
import type { Product } from '../../../types/Product'
const Home = () => {
  const navigate = useNavigate()
  const [products, setProducts] = React.useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = React.useState(true)
  const [productsError, setProductsError] = React.useState<string | null>(null)

  React.useEffect(() => {
    const controller = new AbortController()
    getProducts({ pageNumber: 0 }, controller.signal)
      .then((result) => setProducts(result.content.slice(0, 8)))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setProductsError(
          error instanceof Error ? error.message : 'Unable to load products.'
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingProducts(false)
      })
    return () => controller.abort()
  }, [])

  return (
    <>
     <div className='space-y-5 lg:space-y-10 relative pb-20'>
        <ElectricCategory></ElectricCategory>
        <section className='px-5 lg:px-20'>
          <h1 className='text-lg lg:text-4xl font-bold text-primary-color pb-5 text-center'>FEATURED PRODUCTS</h1>
          {loadingProducts ? (
            <div className='flex justify-center py-10' role='status'><CircularProgress /></div>
          ) : productsError ? (
            <Alert severity='error'>{productsError}</Alert>
          ) : products.length > 0 ? (
            <div className='grid grid-cols-1 justify-items-center gap-y-8 sm:grid-cols-2 lg:grid-cols-4'>
              {products.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <p className='py-8 text-center text-gray-500'>No products are available yet.</p>
          )}
        </section>
        <CategoryGrid></CategoryGrid>
        <div className='pt-20'>
          <h1 className='text-lg lg:text-4xl font-bold text-primary-color pb-5 lg:pb-20 text-center'>TODAY'S DEALS</h1>
        </div>
        <Deal></Deal>
        <section className='pt-20'>
          <h1 className='text-lg lg:text-4xl font-bold text-primary-color pb-5 lg:pb-20 text-center'>SHOP BY CATEGORY</h1>
           <ShopByCategory></ShopByCategory>
        </section>
        <section className='lg:px-20 relative h-[200px] lg:h-[450px] object-cover'>
          <img className='w-full h-full' src='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ5NFuD8yaH-eSxBj3IzbhM5ikib9YOVA6EEEnB2XBwJg&s=10' alt=''></img>
          <div className="absolute top-1/2 left-4 lg:left-[15rem] transform -translate-x-1/2 font-semibold lg:text-4xl space-y-3">
          <h3>Sell your Product</h3>
          <p className='text-lg md:text-2xl'>with 
          <span className='logo text-primary-color'> Shopora
            </span></p>
            <div className='pt-6 flex justify-center px-0 '>
              <Button onClick={() => navigate('/become-seller')} variant='contained' startIcon={<Storefront/>} size='large'>Become Seller</Button>
            </div>
            </div>
          </section>       
        </div> 
    </>
  )
}

export default Home
