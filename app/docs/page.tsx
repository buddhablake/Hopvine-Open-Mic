"use client";

import NextLink from "next/link";
import {
  Button,
  Callout,
  Card,
  Container,
  Flex,
  Heading,
  Link,
  Separator,
  Text,
} from "@radix-ui/themes";

export default function DocsPage() {
  return (
    <Container size="3" p="6">
      <Flex direction="column" gap="6">

        <Flex align="center" justify="between">
          <Heading size="7">Staff Guide</Heading>
          <Button variant="ghost" asChild>
            <NextLink href="/admin">← Back to Admin</NextLink>
          </Button>
        </Flex>

        <Text color="gray">
          Everything you need to run a Hopvine open mic night, start to finish.
        </Text>

        {/* Overview */}
        <Card>
          <Flex direction="column" gap="3">
            <Heading size="4">The Night at a Glance</Heading>
            <Flex direction="column" gap="1">
              <Text size="2">1. Admin opens sign-ups → performers sign up on the bar tablet</Text>
              <Text size="2">2. Admin triggers the lottery → set list is randomly assigned</Text>
              <Text size="2">3. Host reviews and optionally reorders on the host screen</Text>
              <Text size="2">4. Host goes live → performers see the set list on their phones</Text>
              <Text size="2">5. The show runs; host works through the list in order</Text>
              <Text size="2">6. Admin resets data before the next open mic night</Text>
            </Flex>
          </Flex>
        </Card>

        <Separator size="4" />

        {/* Logging In */}
        <Flex direction="column" gap="3">
          <Heading size="5">Logging In</Heading>
          <Card>
            <Flex direction="column" gap="3">
              <Flex direction="column" gap="1">
                <Text size="2">1. Go to <Link href="https://hopvine-open-mic.vercel.app/login" target="_blank">hopvine-open-mic.vercel.app/login</Link> on any device.</Text>
                <Text size="2">2. Enter the shared username and password.</Text>
                <Text size="2">3. You&apos;ll be taken to the Admin screen.</Text>
              </Flex>
              <Callout.Root size="1">
                <Callout.Text>Sessions stay active for 48 hours — no need to log in again the same night.</Callout.Text>
              </Callout.Root>
            </Flex>
          </Card>
        </Flex>

        <Separator size="4" />

        {/* Admin */}
        <Flex direction="column" gap="3">
          <Flex direction="column" gap="1">
            <Heading size="5">Admin</Heading>
            <Text size="2" color="gray">Performed by bar staff or Justin before the show begins.</Text>
          </Flex>

          <Card>
            <Flex direction="column" gap="3">
              <Heading size="4">Open Sign-Ups</Heading>
              <Flex direction="column" gap="1">
                <Text size="2">1. On the <Link href="https://hopvine-open-mic.vercel.app/admin" target="_blank">Admin screen</Link>, tap <Text as="span" size="2" weight="bold">Open Sign-Ups</Text> and confirm.</Text>
                <Text size="2">2. A new event is created for tonight, named with today&apos;s date.</Text>
                <Text size="2">3. Open the sign-up screen on the bar tablet and leave it there for performers.</Text>
              </Flex>
              <Callout.Root size="1">
                <Callout.Text>Opening sign-ups creates a brand-new event. The previous night&apos;s data is preserved and unaffected.</Callout.Text>
              </Callout.Root>
            </Flex>
          </Card>

          <Card>
            <Flex direction="column" gap="3">
              <Heading size="4">Monitor Sign-Ups</Heading>
              <Text size="2">The Admin screen shows every performer who has signed up, in sign-up order. No action needed — just watch it fill up in real time.</Text>
            </Flex>
          </Card>

          <Card>
            <Flex direction="column" gap="3">
              <Heading size="4">Trigger the Lottery</Heading>
              <Text size="2" color="gray">Do this when sign-up time is over — typically around 7:30.</Text>
              <Flex direction="column" gap="1">
                <Text size="2">1. On the Admin screen, tap <Text as="span" size="2" weight="bold">Trigger Lottery</Text> and confirm.</Text>
                <Text size="2">2. The app randomly selects up to 15 performers for the main set list.</Text>
                <Text size="2">3. Any remaining performers are placed in a spillover pool with their own order.</Text>
                <Text size="2">4. Tell the host the set list is ready.</Text>
              </Flex>
              <Callout.Root size="1">
                <Callout.Text>The results page does not go live yet. Performers cannot see the set list until the host publishes it.</Callout.Text>
              </Callout.Root>
            </Flex>
          </Card>
        </Flex>

        <Separator size="4" />

        {/* Host */}
        <Flex direction="column" gap="3">
          <Flex direction="column" gap="1">
            <Heading size="5">Host</Heading>
            <Text size="2" color="gray">Performed by Justin on his own device after the lottery is triggered.</Text>
          </Flex>

          <Card>
            <Flex direction="column" gap="3">
              <Heading size="4">Review the Set List</Heading>
              <Flex direction="column" gap="1">
                <Text size="2">1. Go to <Link href="https://hopvine-open-mic.vercel.app/host" target="_blank">hopvine-open-mic.vercel.app/host</Link> (log in if prompted).</Text>
                <Text size="2">2. You&apos;ll see the <Text as="span" size="2" weight="bold">Main Set List</Text> (up to 15 performers) and the <Text as="span" size="2" weight="bold">Spillover Pool</Text>.</Text>
                <Text size="2">3. Drag and drop rows within either list to reorder. Numbers update automatically.</Text>
                <Text size="2">4. The two lists are independent — you cannot move a performer from one list to the other.</Text>
              </Flex>
              <Callout.Root size="1">
                <Callout.Text>Reordering is optional. If the lottery order works, skip straight to Go Live.</Callout.Text>
              </Callout.Root>
            </Flex>
          </Card>

          <Card>
            <Flex direction="column" gap="3">
              <Heading size="4">Go Live</Heading>
              <Flex direction="column" gap="1">
                <Text size="2">1. When you&apos;re happy with the order, tap <Text as="span" size="2" weight="bold">Go Live</Text> and confirm.</Text>
                <Text size="2">2. The results page goes live instantly — performers will see the set list on their phones without refreshing.</Text>
                <Text size="2">3. The host screen switches to a read-only view of the published list.</Text>
              </Flex>
              <Callout.Root size="1" color="red">
                <Callout.Text>Go Live is permanent. The set list cannot be edited or re-ordered after publishing.</Callout.Text>
              </Callout.Root>
            </Flex>
          </Card>

          <Card>
            <Flex direction="column" gap="3">
              <Heading size="4">During the Show</Heading>
              <Flex direction="column" gap="1">
                <Text size="2">1. Call performers in order from the main set list (1, 2, 3...).</Text>
                <Text size="2">2. If time allows after the main list, work through the spillover pool in order.</Text>
                <Text size="2">3. The host screen shows both lists (read-only) for easy reference while the show is running.</Text>
              </Flex>
            </Flex>
          </Card>
        </Flex>

        <Separator size="4" />

        {/* After */}
        <Flex direction="column" gap="3">
          <Heading size="5">After the Night</Heading>
          <Card>
            <Flex direction="column" gap="3">
              <Heading size="4">Reset for Next Time</Heading>
              <Text size="2" color="gray">Do this before the next open mic night to start fresh.</Text>
              <Flex direction="column" gap="1">
                <Text size="2">1. On the Admin screen, scroll to the <Text as="span" size="2" weight="bold" color="red">Danger Zone</Text> at the bottom.</Text>
                <Text size="2">2. Tap <Text as="span" size="2" weight="bold">Reset Event Data</Text>.</Text>
                <Text size="2">3. Type <Text as="span" size="2" weight="bold">DELETE</Text> in the confirmation box (all caps, exactly as shown).</Text>
                <Text size="2">4. Tap <Text as="span" size="2" weight="bold">Permanently Delete</Text>.</Text>
              </Flex>
              <Callout.Root size="1">
                <Callout.Text>This clears all sign-ups and set list entries. Event records and your login session are not affected. The app is ready for the next night.</Callout.Text>
              </Callout.Root>
            </Flex>
          </Card>
        </Flex>

        <Separator size="4" />

        {/* Good to Know */}
        <Flex direction="column" gap="3">
          <Heading size="5">Good to Know</Heading>
          <Card>
            <Flex direction="column" gap="2">
              <Text size="2">• Performers reach the results page via the QR code shown after they sign up. You can also visit <Link href="https://hopvine-open-mic.vercel.app/results" target="_blank">hopvine-open-mic.vercel.app/results</Link> directly.</Text>
              <Text size="2">• The lottery cap is 15 performers for the main set. Everyone else goes to the spillover pool.</Text>
              <Text size="2">• If something goes wrong before going live, use Reset Event Data and start again from Open Sign-Ups.</Text>
              <Text size="2">• There is no logout button. Sessions expire automatically after 48 hours.</Text>
            </Flex>
          </Card>
        </Flex>

      </Flex>
    </Container>
  );
}
