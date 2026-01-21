import { useState } from 'react';
import { User, Mail, Shield, Hash, MapPin, Phone, Calendar, Building, Briefcase } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import Cities from '@/components/tabs/Cities';
import { MenuList } from '@/MenuList';

const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Properly extract user info from the actual response structure
  const userName = user?.user_name || user?.name || 'User';
  const userEmail = user?.user_email || user?.email || 'Not available';
  const userRole = user?.role_name || 'User';
  const userId = user?.id || 'N/A';
  const userType = user?.user_type || '';
  const userMobile = user?.user_mobile || '';
  const companyName = user?.company_name || '';
  const softwareName = user?.software_name || '';
  const subscriptionPlan = user?.customer_subscription_plan_code || '';
  const subscriptionStartDate = user?.customer_subscription_plan_start_date || '';
  const subscriptionEndDate = user?.customer_subscription_plan_end_date || '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to TPM management system</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="cities">
            <MapPin className="h-4 w-4 mr-2" />
            Cities
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* User Info Card */}
            <Card className="shadow-sm lg:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    
                  </div>
                  <div>
                    <span>Welcome, {userName}!</span>
                    <CardDescription className="mt-1">Your account information</CardDescription>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Name</p>
                      <p className="font-medium">{userName}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium break-all text-sm">{userEmail}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <Shield className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Role</p>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{userRole}</p>
                        {userType && (
                          <Badge variant="secondary" className="text-xs">{userType}</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <Hash className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">User ID</p>
                      <p className="font-medium">{userId}</p>
                    </div>
                  </div>

                  {userMobile && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                      <Phone className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Mobile</p>
                        <p className="font-medium">{userMobile}</p>
                      </div>
                    </div>
                  )}

                  {companyName && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                      <Building className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground">Company</p>
                        <p className="font-medium">{companyName}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats Card */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
                <CardDescription>System overview</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900">
                      <MapPin className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">Cities</p>
                      <p className="text-2xl font-bold">0</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Subscription Info */}
          {subscriptionPlan && (
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Subscription Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Plan Code</p>
                    <p className="font-medium">{subscriptionPlan}</p>
                  </div>
                  {softwareName && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Software</p>
                      <p className="font-medium">{softwareName}</p>
                    </div>
                  )}
                  {subscriptionStartDate && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Valid Period
                      </p>
                      <p className="font-medium text-sm">
                        {subscriptionStartDate} to {subscriptionEndDate}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Debug Info - Remove this in production */}
          {process.env.NODE_ENV === 'development' && (
            <Card className="shadow-sm border-dashed border-amber-500">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <span>🐛</span> Debug: User Data (Remove in Production)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs overflow-auto bg-muted p-4 rounded max-h-96">
                  {JSON.stringify(user, null, 2)}
                </pre>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Cities Tab */}
        <TabsContent value="cities" className="space-y-6">
          <Cities />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;