# Supporter

## Package Management

This repo uses `pnpm` if you need to install this on your pc:
`TODO: GET PNPM install code for mac, pc, linux`

### How to install packages:

```bash
pnpm -F <package-filter> add/remove package-name
```

For example:

```bash
pnpm -F ui add react-dropzone
```

## Agent playground

[Official Docs](https://docs.convex.dev/agents/playground)

When making AI Agents or tooling for those agents, its very useful to be able to have a playground to make changes to them.

For this you can use the playground.

### Starting the playground

#### Generating a Key (You will need to do this once.)

To start with you will need an API key. To generate this, ensure you have the project running in another terminal window. Then in a seperate window run the following:

```bash
pnpm dlx convex run --component agent apiKeys:issue '{name:"test"}'
```

Copy the key that is displayed.

#### Starting the playground

Run the following

```bash
pnpm dlx convex run --component agent apiKeys:issue '{name:"test"}'
```

You will be prompted for your api key.

Have fun!

### Creating a new agent
