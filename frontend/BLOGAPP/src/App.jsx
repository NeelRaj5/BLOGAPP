import React from 'react'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import {Toaster} from 'react-hot-toast'
import BlogLandingPage from './pages/Blog/BlogLandingPage'
import BlogPostView from './pages/Blog/BlogPostView'
import PostByTags from './pages/Blog/PostByTags'
import SearchPosts from './pages/Blog/SearchPosts'
import AdminLogin from './pages/Admin/AdminLogin'
import BlogPosts from './pages/Admin/BlogPosts'
import PrivateRoute from './routes/PrivateRoute';
import BlogPostEditor from './pages/Admin/BlogPostEditor'
import Comments from './pages/Admin/Comments'
import Dashboard from './pages/Admin/Dashboard'

const App = () => {
  return (
    <div>
      <Router>
        <Routes>
          {/* Default Route */}
          <Route path='/'element={<BlogLandingPage/>}/>
          <Route path='/:slug' element={<BlogPostView/>}/>
          <Route path='/tag/:tagName' element={<PostByTags/>}/>
          <Route path='search' element={<SearchPosts/>}/>

          {/* Admin Routes */}
          <Route element={<PrivateRoute allowedRoles={["admin"]}/>}/>
            <Route path='/admin/dashboard' element={<Dashboard/>}/>
            <Route path='/admin/posts' element={<BlogPosts/>}/>
            <Route path='/admin/create' element={<BlogPostEditor/>}/>
            <Route path='/admin/edit/:postSlug' element={<BlogPostEditor isEdit={true}/>}/>
            <Route path='/admin/comments' element={<Comments/>}/>



          <Route path='/admin-login' element={<AdminLogin/>}/>

        </Routes>
      </Router>
      <Toaster 
      toastOptions={{
        className:"",
        style:{
          fontSize:"13px"
        }
      }} />
    </div>
  )
}

export default App