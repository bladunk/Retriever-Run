// Fixed-time Art Studio inspections. Render one sample per second, never
// present these as gameplay footage or include them in the shipping build.
export const takes = {
  'ozark-grove':[2,{ territory:5, camera:'grove', light:'overcast', offset:13 }],
  'ozark-river':[1,{ territory:5, camera:'shore', light:'rain', offset:16 }],
  'delta-mist':[1,{ territory:3, camera:'trail', light:'mist', offset:16 }],
  'coast-dawn':[1,{ territory:1, camera:'shore', light:'dawn', offset:7 }],
  'prairie-rain':[1,{ territory:9, camera:'shore', light:'rain', offset:16 }],
  'boreal-snow':[1,{ territory:13, camera:'grove', light:'snow', offset:17 }],
  'mountain-sun':[1,{ territory:14, camera:'trail', nature:'sunbreak', offset:13 }],
  'aurora':[1,{ territory:15, camera:'trail', nature:'aurora', offset:47 }],
  'side-run':[2,{ territory:2, view:'dog', motion:'Run', camera:'side', offset:9, light:'dawn' }],
  'flight':[2,{ territory:7, view:'wildlife', species:'crane', motion:'Glide', camera:'side', light:'dawn' }],
}
