import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle, Loader2, Database } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function DatabaseTest() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any>(null);

  const testDatabase = async () => {
    setTesting(true);
    setResults(null);

    const tests = {
      connection: false,
      challengesTable: false,
      participantsTable: false,
      enums: false,
      policies: false,
    };

    try {
      // Test 1: Basic connection
      const { data: connectionTest, error: connectionError } = await supabase
        .from('challenges')
        .select('count')
        .limit(0);
      
      tests.connection = !connectionError;
      
      // Test 2: Challenges table structure
      if (!connectionError) {
        const { data: challengesTest, error: challengesError } = await supabase
          .from('challenges')
          .select('id, title, type, status')
          .limit(1);
        
        tests.challengesTable = !challengesError;
      }

      // Test 3: Participants table
      const { data: participantsTest, error: participantsError } = await supabase
        .from('challenge_participants')
        .select('id')
        .limit(1);
      
      tests.participantsTable = !participantsError;

      // Test 4: Try to insert a test challenge (will fail due to auth, but should show table exists)
      const { error: insertError } = await supabase
        .from('challenges')
        .insert({
          title: 'Test Challenge',
          type: 'no_spend',
          start_date: '2024-01-01',
          end_date: '2024-01-31',
        });

      // If error is about auth/RLS, that's good - table exists
      tests.policies = insertError?.message?.includes('RLS') || insertError?.message?.includes('auth') || false;

      setResults({
        tests,
        errors: {
          connection: connectionError?.message,
          challenges: challengesError?.message,
          participants: participantsError?.message,
          insert: insertError?.message,
        }
      });

    } catch (error: any) {
      setResults({
        tests,
        error: error.message,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card className="glass-card border-white/10 max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          Database Connection Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button
          onClick={testDatabase}
          disabled={testing}
          className="w-full"
        >
          {testing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Testing Database...
            </>
          ) : (
            <>
              <Database className="w-4 h-4 mr-2" />
              Test Database Connection
            </>
          )}
        </Button>

        {results && (
          <div className="space-y-3">
            <h3 className="font-semibold">Test Results:</h3>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {results.tests.connection ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                <span>Database Connection</span>
              </div>

              <div className="flex items-center gap-2">
                {results.tests.challengesTable ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                <span>Challenges Table</span>
              </div>

              <div className="flex items-center gap-2">
                {results.tests.participantsTable ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                <span>Participants Table</span>
              </div>

              <div className="flex items-center gap-2">
                {results.tests.policies ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                <span>Security Policies</span>
              </div>
            </div>

            {results.errors && (
              <div className="mt-4">
                <h4 className="font-medium text-sm mb-2">Error Details:</h4>
                <div className="bg-muted/50 rounded-lg p-3 text-xs space-y-1">
                  {Object.entries(results.errors).map(([key, error]) => (
                    error && (
                      <div key={key}>
                        <strong>{key}:</strong> {error as string}
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}

            {results.error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  General Error: {results.error}
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}