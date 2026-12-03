import React from 'react'

const SimilarProductCard = () => {
  return (
    <>
     <div className='group px-4 relative w-[280px]'>
      <div className='card'><img
        className='card-media object-top '
        src='https://rukminim2.flixcart.com/image/1536/1536/xif0q/t-shirt/u/q/k/s-gg-oversize-black-spider-feel-track-original-imahhxnrdjhaw7uh.jpeg?q=90' alt="Product" 
        />
        </div>
        <div className='details pt-3 space-y-1 group-hover-effect rounded-md'>
          <div className='name'>
            <h1>FEEL TRACK</h1>
            <p className="break-words whitespace-normal"> Men Printed Round Neck Pure Cotton Black T-Shirt</p>
            </div>
            <div className='price flex items-center gap-3'>
              <span className='font-semibold text-gray-800 '>₹339 </span>
              <span className='thin-line-through text-gray-400'>₹899</span>
              <span>62%</span>
              </div>
          </div>
    </div>
    </>
  )
}

export default SimilarProductCard
