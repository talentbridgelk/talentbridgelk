import {useState,useEffect,useRef} from 'react'
import {apiFetch} from '../../api.js'
import {useAuth} from '../auth/authState.js'
import toast from 'react-hot-toast'

import {supabase} from '../../supabaseClient.js'

const rejected = 'Student session rejected. Sign in again.'

export function useStudy(){
  const {currentUser,isStudent,authLoading}=useAuth()
  const token=isStudent ? currentUser?.accessToken : ''
  const [result,set]=useState({})
  const [retry,reload]=useState(0)
  const [busy,lock]=useState(false)
  const writing=useRef(false)
  const attempted = useRef(null)
  const userId = currentUser?.id
  const headers={Authorization:'Bearer '+token}
  useEffect(()=>{
    if(!token){attempted.current=null;return}
    const controller=new AbortController()
    apiFetch('/study',{headers:{Authorization:'Bearer '+token},signal:controller.signal})
      .then(data=>{
        if(controller.signal.aborted)return
        attempted.current=null
        set({token,data})
      })
      .catch(async error=>{
        if(controller.signal.aborted)return
        if(error.message!==rejected || !supabase || !userId || attempted.current===userId)throw error
        attempted.current=userId
        const {data}=await supabase.auth.getSession()
        if(controller.signal.aborted || data.session?.user.id!==userId)throw error
        if(data.session.access_token===token){
          const refreshed=await supabase.auth.refreshSession()
          if(refreshed.error || refreshed.data.session?.user.id!==userId)throw error
          if(refreshed.data.session.access_token===token)throw error
        }
        // AuthProvider triggers the next GET when the token changes.
      })
      .catch(e=>{if(!controller.signal.aborted)set({token,error:e.message})})
    return ()=>controller.abort()
  },[token,retry,userId])
  const {data,error}=token && result.token===token ? result : {}
  async function write(path,body){
    if(!data||writing.current)return false
    writing.current=true
    lock(true)
    try{
      await apiFetch('/study'+path,{method:'PUT',headers,body:JSON.stringify(body)})
      const updated=await apiFetch('/study',{headers})
      set({token,data:updated})
      return true
    }catch(e){
      if(e.message===rejected)reload(n=>n+1)
      toast.error('Save not confirmed. Check your changes and retry. '+e.message)
      return false
    }
    finally{writing.current=false;lock(false)}
  }
  return {data,error,busy,write,student:!!token,loading:authLoading||!!(token&&!data&&!error),
    retry:()=>reload(n=>n+1)}
}
