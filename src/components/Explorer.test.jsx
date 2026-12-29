import { screen, waitForElementToBeRemoved } from "@testing-library/react";
import "@testing-library/jest-dom";
import { S3Client } from "@aws-sdk/client-s3";
import { renderWithProviders } from "../tests/helpers";
import Explorer from "./Explorer";

const sendMock = jest.spyOn(S3Client.prototype, "send");

afterAll(() => {
  sendMock.mockRestore();
});

describe("successful data fetching", () => {
  beforeAll(() => {
    // Resemble the following bucket structure:
    // www.example.com
    // ├── folder
    // │   └── file.txt
    // └── index.html
    const contents = {
      "": {
        CommonPrefixes: [{ Prefix: "folder/" }],
        Contents: [
          {
            Key: "index.html",
            LastModified: new Date("2020-01-01"),
            Size: 100,
          },
        ],
      },
      "folder/": {
        Contents: [
          {
            Key: "folder/file.txt",
            LastModified: new Date("2020-02-01"),
            Size: 200,
          },
        ],
      },
    };
    sendMock.mockImplementation(async ({ input }) =>
      input.Bucket === process.env.BUCKET_NAME && input.Delimiter === "/"
        ? (contents[input.Prefix] ?? {})
        : {}
    );
  });

  test("renders basic layout", async () => {
    renderWithProviders(<Explorer />);

    expect(screen.getByRole("navigation")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  test("shows top-level contents", async () => {
    renderWithProviders(<Explorer />);

    expect(
      await screen.findByRole("row", { name: /folder\// })
    ).toBeInTheDocument();
  });

  test("filters contents matching exclude pattern", async () => {
    renderWithProviders(<Explorer />);

    await waitForElementToBeRemoved(
      screen.queryByText("Loading...", { selector: "td" }) // spinner
    );
    expect(
      screen.queryByRole("row", { name: /index\.html/ })
    ).not.toBeInTheDocument();
  });

  test("shows no contents for invalid prefix", async () => {
    renderWithProviders(<Explorer />, { route: "/?prefix=dummy/" });

    await waitForElementToBeRemoved(
      screen.queryByText("Loading...", { selector: "td" }) // spinner
    );
    expect(screen.getAllByRole("rowgroup")[1]).toBeEmptyDOMElement();
  });

  test("can navigate through contents", async () => {
    const { user } = renderWithProviders(<Explorer />);

    await user.click(await screen.findByRole("link", { name: "folder/" }));
    expect(
      await screen.findByRole("row", { name: /file\.txt/ })
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "bucket root" }));
    expect(
      await screen.findByRole("row", { name: /folder\// })
    ).toBeInTheDocument();
  });
});

describe("failed data fetching", () => {
  beforeAll(() => {
    // Throw an error when listing the bucket.
    sendMock.mockRejectedValue(new Error("Error"));
  });

  test("shows error message", async () => {
    renderWithProviders(<Explorer />);

    expect(
      await screen.findByRole("row", { name: "Failed to fetch data: Error" })
    ).toBeInTheDocument();
  });
});
