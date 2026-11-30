import React from 'react'

export default function Price(price) {
  return  new Intl.NumberFormat('vi-VN').format(price) + 'đ'
}
