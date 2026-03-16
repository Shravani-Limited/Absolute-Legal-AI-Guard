import { useEffect } from 'react'
import { Check, X, Zap } from 'lucide-react'

export const Toast = ({ message, type, onClose }: { message: string; type: 'success' | 'error' | 'info'; onClose: () => void }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000)
        return () => clearTimeout(timer)
    }, [onClose])

    const bgColor = type === 'success' ? 'bg-emerald-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'

    return (
        <div className={`fixed top-4 right-4 z-50 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg toast-enter flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-300`}>
            {type === 'success' && <Check className="w-4 h-4" />}
            {type === 'error' && <X className="w-4 h-4" />}
            {type === 'info' && <Zap className="w-4 h-4" />}
            <span className="font-medium">{message}</span>
        </div>
    )
}
