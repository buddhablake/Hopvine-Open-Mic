"use client";

import Image from "next/image";
import { Container, Flex, Text } from "@radix-ui/themes";
import { QRCodeSVG } from "qrcode.react";

export default function QRPage() {
  const resultsUrl = process.env.NEXT_PUBLIC_RESULTS_URL ?? "";

  return (
    <Container size="2">
      <Flex direction="column" align="center" justify="center" gap="6" height="100vh">
        <Image
          src="/hopvine-logo.png"
          alt="Hopvine Pub"
          width={280}
          height={144}
          priority
        />
        <QRCodeSVG value={resultsUrl} size={280} />
        <Text size="5" align="center" weight="medium">
          Scan to see tonight&apos;s set list
        </Text>
      </Flex>
    </Container>
  );
}
