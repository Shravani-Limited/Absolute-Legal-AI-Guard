import { useState, useEffect } from 'react'
import {
    CreditCard,
    Download,
    Check,
    Crown,
    Server,
    User,
    Loader2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog'
import {
    getUserInvoices,
    getUserSubscription,
    updateUserSubscription,
    addInvoice
} from '@/utils/localStorage'
import type { Invoice, SubscriptionData } from '@/types'

const BillingView = ({ showToast, userId }: { showToast: (msg: string, type: 'success' | 'error' | 'info') => void; userId?: string }) => {
    const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly')
    const [invoices, setInvoices] = useState<Invoice[]>([])
    const [subscription, setSubscription] = useState<SubscriptionData | null>(null)
    const [isProcessing, setIsProcessing] = useState(false)
    const [showCancelDialog, setShowCancelDialog] = useState(false)

    useEffect(() => {
        if (userId) {
            const userInvoices = getUserInvoices(userId)
            setInvoices(userInvoices)

            const userSub = getUserSubscription(userId)
            setSubscription(userSub)
            setBillingPeriod(userSub.billingPeriod)
        }
    }, [userId])

    const handlePlanChange = async (newPlan: 'starter' | 'pro' | 'enterprise', period: 'monthly' | 'yearly') => {
        if (!userId || !subscription) return

        setIsProcessing(true)

        // Simulate Stripe checkout
        setTimeout(() => {
            const planPrices: Record<string, Record<string, string>> = {
                starter: { monthly: '£0', yearly: '£0' },
                pro: { monthly: '£29', yearly: '£290' },
                enterprise: { monthly: 'Custom', yearly: 'Custom' }
            }

            const price = planPrices[newPlan][period]

            // Update subscription
            const updatedSub = updateUserSubscription(userId, {
                plan: newPlan,
                billingPeriod: period,
                status: 'active',
                currentPeriodEnd: new Date(Date.now() + (period === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString(),
                cancelAtPeriodEnd: false
            })

            setSubscription(updatedSub)

            // Add invoice if not free plan
            if (newPlan !== 'starter') {
                const newInvoice: Invoice = {
                    id: `INV-${Date.now()}`,
                    date: new Date().toISOString().split('T')[0],
                    amount: price,
                    status: 'Paid',
                    description: `${newPlan.charAt(0).toUpperCase() + newPlan.slice(1)} Plan - ${period === 'monthly' ? 'Monthly' : 'Annual'} Subscription`
                }

                addInvoice(userId, newInvoice)
                setInvoices([newInvoice, ...invoices])
            }

            setIsProcessing(false)

            if (newPlan === subscription.plan) {
                showToast(`Billing period changed to ${period}`, 'success')
            } else if (newPlan === 'starter') {
                showToast('Downgraded to Starter plan', 'info')
            } else {
                showToast(`Successfully upgraded to ${newPlan.charAt(0).toUpperCase() + newPlan.slice(1)} plan!`, 'success')
            }
        }, 1500)
    }

    const handleCancelSubscription = () => {
        if (!userId || !subscription) return

        setIsProcessing(true)

        setTimeout(() => {
            const updatedSub = updateUserSubscription(userId, {
                cancelAtPeriodEnd: true
            })

            setSubscription(updatedSub)
            setShowCancelDialog(false)
            setIsProcessing(false)
            showToast('Subscription will be cancelled at the end of the billing period', 'info')
        }, 1000)
    }

    const handleReactivateSubscription = () => {
        if (!userId || !subscription) return

        setIsProcessing(true)

        setTimeout(() => {
            const updatedSub = updateUserSubscription(userId, {
                cancelAtPeriodEnd: false,
                status: 'active'
            })

            setSubscription(updatedSub)
            setIsProcessing(false)
            showToast('Subscription reactivated successfully!', 'success')
        }, 1000)
    }

    const getPlanDetails = (plan: string) => {
        const details: Record<string, { name: string; icon: any }> = {
            starter: { name: 'Starter', icon: User },
            pro: { name: 'Pro', icon: Crown },
            enterprise: { name: 'Enterprise', icon: Server }
        }
        return details[plan] || details.starter
    }

    if (!subscription || !userId) {
        return (
            <div className="p-8 flex items-center justify-center min-h-[50vh]">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-4" />
                    <p className="text-slate-400 font-medium font-mono uppercase tracking-widest text-xs">Loading Secure Billing Vault...</p>
                </div>
            </div>
        )
    }

    const planDetails = getPlanDetails(subscription.plan)
    const PlanIcon = planDetails.icon

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 w-full max-w-7xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Billing & Plans</h1>
                    <p className="text-slate-400 font-medium">Manage your subscription, invoices, and enterprise scaling</p>
                </div>
                <div className="flex items-center gap-3 bg-slate-900/50 p-1.5 rounded-xl border border-slate-800">
                    <button
                        onClick={() => setBillingPeriod('monthly')}
                        className={`px-6 py-2 rounded-lg text-sm font-black transition-all ${billingPeriod === 'monthly' ? 'bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/20' : 'text-slate-500 hover:text-white'}`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setBillingPeriod('yearly')}
                        className={`px-6 py-2 rounded-lg text-sm font-black transition-all flex items-center gap-2 ${billingPeriod === 'yearly' ? 'bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-500/20' : 'text-slate-500 hover:text-white'}`}
                    >
                        Yearly
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${billingPeriod === 'yearly' ? 'bg-slate-900/20' : 'bg-emerald-500/10 text-emerald-500'}`}>-17%</span>
                    </button>
                </div>
            </div>

            {/* Current Plan Card */}
            <Card className="border-slate-800 glass border-slate-800/50 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-emerald-500/10 transition-all" />
                <CardHeader>
                    <CardTitle className="text-white text-sm uppercase tracking-[0.2em] font-black">Current Plan Activity</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center shadow-2xl">
                                <PlanIcon className="w-8 h-8 text-emerald-500" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <span className="text-2xl font-black text-white tracking-tight">{planDetails.name} Plan</span>
                                    <Badge className={`${subscription.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                        subscription.status === 'cancelled' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                            'bg-amber-500/10 text-amber-500 border-amber-500/20'
                                        } font-bold px-3 py-1`}>
                                        {subscription.status === 'active' && !subscription.cancelAtPeriodEnd ? 'ACTIVE' :
                                            subscription.cancelAtPeriodEnd ? 'CANCELLING' :
                                                subscription.status.toUpperCase()}
                                    </Badge>
                                </div>
                                <p className="text-slate-500 font-medium text-sm">
                                    {subscription.plan === 'starter' ? 'Free forever for basic legislative tracking' :
                                        subscription.cancelAtPeriodEnd ? `Access remains until ${new Date(subscription.currentPeriodEnd).toLocaleDateString()}` :
                                            `${subscription.billingPeriod.toUpperCase()} • Renews on ${new Date(subscription.currentPeriodEnd).toLocaleDateString()}`}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            {subscription.cancelAtPeriodEnd ? (
                                <Button
                                    onClick={handleReactivateSubscription}
                                    disabled={isProcessing}
                                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-black px-6 h-12 rounded-xl shadow-lg shadow-emerald-500/20"
                                >
                                    {isProcessing && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                                    Reactivate Subscription
                                </Button>
                            ) : subscription.plan !== 'starter' && (
                                <Button
                                    variant="outline"
                                    onClick={() => setShowCancelDialog(true)}
                                    className="border-slate-800 text-slate-400 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 rounded-xl h-12 font-bold px-6"
                                >
                                    Cancel Subscription
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    {
                        id: 'starter',
                        name: 'Starter',
                        price: '£0',
                        period: '/mo',
                        description: 'For individual researchers & students',
                        features: ['5 Legislative Searches / mo', 'Core Swarm Access', 'UK GDPR Baseline', 'Community Support'],
                    },
                    {
                        id: 'pro',
                        name: 'Pro',
                        price: billingPeriod === 'monthly' ? '£29' : '£290',
                        period: billingPeriod === 'monthly' ? '/mo' : '/yr',
                        description: 'For specialized legal & compliance teams',
                        features: ['Unlimited Audits', 'Full Reasoning Swarm', 'DPA 2018 Special Rules', 'Priority 24/7 Support', 'Custom Doc Generation'],
                    },
                    {
                        id: 'enterprise',
                        name: 'Enterprise',
                        price: 'Custom',
                        period: '',
                        description: 'For large legal firms & corporations',
                        features: ['On-Premise Deployment', 'Private Knowledge Graphs', 'Bletchley Safety Accord Alignment', 'SLA Guarantees', 'Dedicated Legal Engineer'],
                    }
                ].map((plan) => {
                    const isCurrentPlan = subscription.plan === plan.id
                    const isHighlighted = plan.id === 'pro'

                    return (
                        <Card
                            key={plan.id}
                            className={`relative flex flex-col ${isHighlighted ? 'bg-emerald-500/5 border-emerald-500/30 shadow-2xl shadow-emerald-500/5' : 'glass border-slate-800/50 border-slate-800'
                                }`}
                        >
                            {isHighlighted && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                    <Badge className="bg-emerald-500 text-slate-900 font-black shadow-lg shadow-emerald-500/40">MOST POPULAR</Badge>
                                </div>
                            )}
                            <CardHeader>
                                <CardTitle className="text-white text-xl font-black">{plan.name}</CardTitle>
                                <CardDescription className="text-slate-500 font-medium">{plan.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6 flex-1">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-black text-white tracking-tighter">{plan.price}</span>
                                    <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">{plan.period}</span>
                                </div>
                                <ul className="space-y-3">
                                    {plan.features.map((feature) => (
                                        <li key={feature} className="flex items-start gap-3 text-sm text-slate-400">
                                            <div className="mt-1 flex-shrink-0 w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                                <Check className="w-2.5 h-2.5 text-emerald-500" />
                                            </div>
                                            <span className="leading-tight">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                            <CardFooter>
                                <Button
                                    onClick={() => plan.id !== 'enterprise' && handlePlanChange(plan.id as any, billingPeriod)}
                                    className={`w-full h-11 rounded-xl font-black transition-all ${isCurrentPlan && !subscription.cancelAtPeriodEnd
                                        ? 'bg-slate-800 text-slate-500 cursor-default grayscale'
                                        : isHighlighted
                                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-900 shadow-lg shadow-emerald-500/20'
                                            : 'border-slate-800 text-white hover:bg-slate-800'
                                        }`}
                                    variant={isCurrentPlan && !subscription.cancelAtPeriodEnd ? 'default' : isHighlighted ? 'default' : 'outline'}
                                    disabled={isProcessing || (isCurrentPlan && !subscription.cancelAtPeriodEnd) || plan.id === 'enterprise'}
                                >
                                    {isProcessing ? (
                                        <div className="flex items-center gap-2">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            SECURE PROCESSING...
                                        </div>
                                    ) : isCurrentPlan && !subscription.cancelAtPeriodEnd ? (
                                        'CURRENT PLAN'
                                    ) : isCurrentPlan && subscription.cancelAtPeriodEnd ? (
                                        'REACTIVATE'
                                    ) : plan.id === 'enterprise' ? (
                                        'CONTACT SALES'
                                    ) : subscription.plan === 'starter' ? (
                                        'UPGRADE NOW'
                                    ) : plan.id === 'starter' ? (
                                        'DOWNGRADE'
                                    ) : (
                                        'CHANGE PLAN'
                                    )}
                                </Button>
                            </CardFooter>
                        </Card>
                    )
                })}
            </div>

            {/* Invoice History */}
            <Card className="border-slate-800 glass border-slate-800/50 overflow-hidden">
                <CardHeader className="bg-slate-900/30 border-b border-slate-800 py-4">
                    <CardTitle className="text-white text-sm uppercase tracking-[0.2em] font-black">Secure Invoice History</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="space-y-0">
                        {invoices.length > 0 ? (
                            invoices.map((invoice) => (
                                <div
                                    key={invoice.id}
                                    className="flex items-center justify-between p-4 px-6 border-b border-slate-800/50 hover:bg-slate-800/30 transition-all group"
                                >
                                    <div className="flex items-center gap-6">
                                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:bg-emerald-500/10 transition-colors">
                                            <CreditCard className="w-6 h-6 text-slate-500 group-hover:text-emerald-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-white tracking-tight">{invoice.description}</p>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{invoice.id} • {invoice.date}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-8">
                                        <span className="font-black text-white text-lg tracking-tighter">{invoice.amount}</span>
                                        <Badge className={`${invoice.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-500' :
                                            invoice.status === 'Pending' ? 'bg-amber-500/10 text-amber-500' :
                                                'bg-red-500/10 text-red-500'
                                            } font-black text-[10px] px-2`}>
                                            {invoice.status.toUpperCase()}
                                        </Badge>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="opacity-0 group-hover:opacity-100 transition-opacity h-10 w-10 text-slate-500 hover:text-white hover:bg-slate-800"
                                            onClick={() => showToast('Invoice PDF generated', 'success')}
                                        >
                                            <Download className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-600 space-y-4">
                                <CreditCard className="w-12 h-12 opacity-20" />
                                <p className="text-sm font-bold uppercase tracking-[0.2em]">No transactional data found</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                <DialogContent className="bg-slate-950 border-slate-800 text-white shadow-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black tracking-tight">Cancel Subscription?</DialogTitle>
                        <DialogDescription className="text-slate-500 font-medium">
                            We're sorry to see you go. You'll retain all Pro features until your current period ends.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-6">
                        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                                <CreditCard className="w-5 h-5 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-200 leading-relaxed">
                                    Your subscription will remain <span className="text-emerald-400 font-bold">active</span> until <span className="text-white font-black">{new Date(subscription.currentPeriodEnd).toLocaleDateString()}</span>. After that, you'll be moved to our free Starter plan.
                                </p>
                            </div>
                        </div>
                    </div>
                    <DialogFooter className="gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setShowCancelDialog(false)}
                            className="border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-white rounded-xl h-11 font-bold flex-1"
                        >
                            Keep Subscription
                        </Button>
                        <Button
                            onClick={handleCancelSubscription}
                            disabled={isProcessing}
                            className="bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500 hover:text-white rounded-xl h-11 font-black flex-1"
                        >
                            {isProcessing && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                            Confim Cancellation
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default BillingView
