import React from 'react'
import SimilarProductCard from './SimilarProductCard'

const SimilarProduct = () => {
  return (
        <div className='gird lg:grid-cols-6 mg:grid-cols-2 sm:grid-cols-1 justify-between gap-4 gap-y-8'>
      {[1,1,1,1,1,1,1,1].map((item)=> <SimilarProductCard/>)}
    </div>
   
  )
}

export default SimilarProduct
