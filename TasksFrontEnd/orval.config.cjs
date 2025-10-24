module.exports = {
  atd: {
    input: "../TasksAPI/atomic-task-demo-api.json",
    output: {
      override: {
        mutator: {
          path: "src/api/mutator/atdinstance.ts",
          name: "customInstance",
        },
      },
      mode: "split",
      target: "./src/gen/endpoints",
      schemas: "./src/gen/model",
      fileExtension: ".gen.ts",
    },
    baseUrl: {
      getBaseUrlFromSpecification: true,
      variables: {
        environment: "BASE_URL",
      },
    },
  },
};
